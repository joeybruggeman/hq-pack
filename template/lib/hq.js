// Reads the HQ base files in hq/. The files are the knowledge: Claude reads and writes them, a push puts them online.
// Since 2.0 the HQ has no database: the owner talks to Claude, the HQ shows the results.
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { marked } from "marked";

const ROOT = process.cwd();

export const BRAND_TABS = [
  { key: "business", label: "Business" },
  { key: "customers", label: "Customers" },
  { key: "moments", label: "Moments" },
  { key: "proof", label: "Proof" },
  { key: "voice", label: "Voice" },
  { key: "look", label: "Look" },
  { key: "owner", label: "You" },
];

function readMd(file) {
  if (!fs.existsSync(file)) return { data: {}, content: "" };
  const parsed = matter(fs.readFileSync(file, "utf8"));
  return { data: parsed.data || {}, content: stripComments(parsed.content || "") };
}

export function stripComments(text) {
  return text.replace(/<!--[\s\S]*?-->/g, "");
}

// Markdown to HTML, without empty template sections (a heading with nothing under it).
export function renderMd(text) {
  const lines = stripComments(text).split("\n");
  const keep = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^#{2,4}\s/.test(line)) {
      let j = i + 1;
      while (j < lines.length && lines[j].trim() === "") j++;
      if (j >= lines.length || /^#{1,4}\s/.test(lines[j])) continue;
    }
    keep.push(line);
  }
  return marked.parse(keep.join("\n"), { gfm: true });
}

export function hasContent(text) {
  return stripComments(text)
    .split("\n")
    .some((l) => l.trim() && !/^#{1,4}\s/.test(l) && !/^Format:|^What the owner|^What waits/.test(l));
}

export function baseFile(key) {
  return readMd(path.join(ROOT, "hq", `${key}.md`));
}

export function clean(v) {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  return typeof v === "string" ? v.trim() : v ? String(v) : "";
}
function color(v, fallback) {
  const c = clean(v);
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : fallback;
}

export const brand = cache(() => {
  const biz = baseFile("business").data;
  const look = baseFile("look").data;
  const owner = baseFile("owner").data;
  const logo = clean(look.logo);
  return {
    name: clean(biz.name) || "My business",
    tagline: clean(biz.tagline),
    website: clean(biz.website),
    type: clean(biz.type),
    language: clean(biz.language),
    owner: clean(owner.name).replace(/\s*\(.*\)\s*$/, ""),
    primary: color(look.primary, "#1F1F1F"),
    accent: color(look.accent, "#8A8A8A"),
    background: color(look.background, "#FFFFFF"),
    text: color(look.text, "#1F1F1F"),
    headingFont: clean(look.heading_font),
    bodyFont: clean(look.body_font),
    // Trusted as written: public/ is not part of the server bundle online, so it cannot be checked there
    logo: !logo ? "" : /^https?:\/\//.test(logo) ? logo : logo.startsWith("/") ? logo : `/${logo}`,
  };
});

// What waits for the owner: the open lines of hq/needs-you.md (Claude ticks them off when done).
export function needsYou() {
  const items = [];
  for (const line of baseFile("needs-you").content.split("\n")) {
    const m = line.match(/^\s*-\s\[( |x|X)\]\s+(.*)$/);
    if (!m) continue;
    items.push({ text: m[2].trim(), done: m[1] !== " " });
  }
  return items;
}

export function logLines() {
  const out = [];
  for (const line of baseFile("log").content.split("\n")) {
    const parts = line.split("|").map((s) => s.trim());
    if (parts.length < 4 || !/^\d{4}-\d{2}-\d{2}/.test(parts[0])) continue;
    out.push({ date: parts[0], who: parts[1], verdict: parts[2], what: parts[3], why: parts.slice(4).join(" | ").replace(/^Why:\s*/i, "") });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

// ---------- helpers ----------

// Black or white text, whichever reads best on a colour (for the colour swatches in the Brand book).
export function onColor(hex) {
  let x = String(hex || "").replace("#", "");
  if (x.length === 3) x = x.split("").map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6 ? "#111111" : "#FFFFFF";
}

export function slugify(s) {
  return clean(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-");
}

export function section(content, heading) {
  const re = new RegExp(`^##\\s+${heading}\\s*$`, "im");
  const m = content.match(re);
  if (!m) return "";
  const rest = content.slice(m.index + m[0].length);
  const next = rest.search(/^##\s/m);
  return (next === -1 ? rest : rest.slice(0, next)).trim();
}

export function firstParagraph(text) {
  return (text || "").split(/\n\s*\n/)[0].replace(/\n/g, " ").replace(/\*\*/g, "").trim();
}

export function listItems(text) {
  return (text || "")
    .split("\n")
    .filter((l) => /^\s*[-*]\s+\S/.test(l))
    .map((l) => l.replace(/^\s*[-*]\s+/, "").replace(/\*\*/g, "").trim());
}

export function brandSummary() {
  const customers = baseFile("customers").content;
  const types = [...customers.matchAll(/^##\s+(.+)$/gm)]
    .map((m) => m[1].replace(/^Buyer type \d+:\s*/i, "").trim())
    .filter((t) => t && !t.includes("<"));
  const proof = baseFile("proof").content;
  const proofCount = (proof.match(/^\s*-\s+\S/gm) || []).length;
  const voice = firstParagraph(section(baseFile("voice").content, "How we sound"));
  const sells = listItems(section(baseFile("business").content, "What we sell")).slice(0, 6);
  return { types, proofCount, voice, sells };
}

export function fmtDate(d) {
  const s = clean(d);
  if (!/^\d{4}-\d{2}-\d{2}/.test(s)) return s;
  return new Date(s.slice(0, 10) + "T12:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function daysAgo(d) {
  const s = clean(d).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return 999;
  return Math.floor((Date.now() - new Date(s + "T12:00:00Z").getTime()) / 86400000);
}
