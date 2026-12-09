// Reads the HQ files (hq/, team/, work/) at build time. Every page is built from these files,
// so a commit and push is all it takes to update the home screen.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

const ROOT = process.cwd();
export const BASE_FILES = [
  { key: "business", label: "Business" },
  { key: "customers", label: "Customers" },
  { key: "proof", label: "Proof" },
  { key: "voice", label: "Voice" },
  { key: "look", label: "Look" },
  { key: "owner", label: "Owner" },
  { key: "log", label: "Log" },
  { key: "needs-you", label: "Needs you" },
];

function readMd(file) {
  if (!fs.existsSync(file)) return { data: {}, content: "" };
  const raw = fs.readFileSync(file, "utf8");
  const parsed = matter(raw);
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

export function baseFile(key) {
  return readMd(path.join(ROOT, "hq", `${key}.md`));
}

export function brand() {
  const biz = baseFile("business").data;
  const look = baseFile("look").data;
  const name = clean(biz.name) || "My business";
  return {
    name,
    tagline: clean(biz.tagline),
    website: clean(biz.website),
    type: clean(biz.type),
    primary: color(look.primary, "#111111"),
    accent: color(look.accent, "#F26B1D"),
    background: color(look.background, "#FFFFFF"),
    text: color(look.text, "#111111"),
    headingFont: clean(look.heading_font) || "Inter",
    bodyFont: clean(look.body_font) || "Inter",
    logo: logoPath(look.logo),
  };
}

function clean(v) {
  return typeof v === "string" ? v.trim() : v ? String(v) : "";
}
function color(v, fallback) {
  const c = clean(v);
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : fallback;
}
function logoPath(v) {
  const p = clean(v);
  if (!p) return "";
  if (/^https?:\/\//.test(p)) return p;
  const rel = p.startsWith("/") ? p : `/${p}`;
  return fs.existsSync(path.join(ROOT, "public", rel)) ? rel : "";
}

// Black or white text, whichever reads best on a colour.
export function onColor(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.6 ? "#111111" : "#FFFFFF";
}

export function fontsHref(b) {
  const fams = [...new Set([b.headingFont, b.bodyFont])]
    .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@400;500;700`)
    .join("&");
  return `https://fonts.googleapis.com/css2?${fams}&display=swap`;
}

export function needsYou() {
  const { content } = baseFile("needs-you");
  const items = [];
  for (const line of content.split("\n")) {
    const m = line.match(/^\s*-\s\[( |x|X)\]\s+(.*)$/);
    if (m) items.push({ done: m[1] !== " ", text: m[2].trim() });
  }
  return { open: items.filter((i) => !i.done), done: items.filter((i) => i.done).length };
}

export function team() {
  const dir = path.join(ROOT, "team");
  if (!fs.existsSync(dir)) return [];
  const people = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => {
      const { data, content } = readMd(path.join(dir, f));
      const slug = f.replace(/\.md$/, "");
      return {
        slug,
        name: clean(data.name) || slug,
        role: clean(data.role),
        status: clean(data.status) || "active",
        hired: clean(data.hired instanceof Date ? data.hired.toISOString().slice(0, 10) : data.hired),
        mission: firstParagraph(section(content, "Mission")),
        content,
      };
    });
  return people.sort((a, b) =>
    a.role === "chief-of-staff" ? -1 : b.role === "chief-of-staff" ? 1 : a.hired.localeCompare(b.hired)
  );
}

export function roleTitle(role) {
  const file = path.join(ROOT, "roles", `${role}.md`);
  if (role === "chief-of-staff") return "Chief of staff";
  if (!fs.existsSync(file)) return role ? role[0].toUpperCase() + role.slice(1) : "";
  return clean(readMd(file).data.title) || role;
}

export function work() {
  const dir = path.join(ROOT, "work");
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const who of fs.readdirSync(dir)) {
    const whoDir = path.join(dir, who);
    if (!fs.statSync(whoDir).isDirectory()) continue;
    for (const f of fs.readdirSync(whoDir)) {
      if (!f.endsWith(".md")) continue;
      const { data, content } = readMd(path.join(whoDir, f));
      const file = f.replace(/\.md$/, "");
      const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : clean(data.date) || file.slice(0, 10);
      out.push({
        who,
        file,
        title: clean(data.title) || file,
        by: clean(data.by) || who,
        date,
        status: clean(data.status) || "done",
        summary: clean(data.summary),
        content,
      });
    }
  }
  return out.sort((a, b) => (b.date + b.file).localeCompare(a.date + a.file));
}

// Small summaries for the "Your brand" cards on the home screen.
export function brandSummary() {
  const customers = baseFile("customers").content;
  const types = [...customers.matchAll(/^##\s+(.+)$/gm)]
    .map((m) => m[1].replace(/^Buyer type \d+:\s*/i, "").trim())
    .filter((t) => t && !t.includes("<"));
  const proof = baseFile("proof").content;
  const proofCount = (proof.match(/^\s*-\s+\S/gm) || []).length;
  const voice = firstParagraph(section(baseFile("voice").content, "How we sound"));
  const business = baseFile("business").content;
  const sells = section(business, "What we sell")
    .split("\n")
    .filter((l) => /^\s*-\s+\S/.test(l))
    .map((l) => l.replace(/^\s*-\s+/, "").replace(/\*\*/g, ""))
    .slice(0, 4);
  return { types, proofCount, voice, sells };
}

function section(content, heading) {
  const re = new RegExp(`^##\\s+${heading}\\s*$`, "im");
  const m = content.match(re);
  if (!m) return "";
  const rest = content.slice(m.index + m[0].length);
  const next = rest.search(/^##\s/m);
  return (next === -1 ? rest : rest.slice(0, next)).trim();
}

function firstParagraph(text) {
  return (text || "").split(/\n\s*\n/)[0].replace(/\n/g, " ").replace(/\*\*/g, "").trim();
}
