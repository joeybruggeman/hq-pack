// Reads the HQ files (hq/, team/, work/, roles/). The files are the knowledge: Claude reads and
// writes them, a push puts them online. What the owner clicks in the HQ (ticks, picks, requests)
// is stored in the database (lib/db.js) and laid over the files here, until the Chief of staff
// runs `npm run sync` and writes it into the files.
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import matter from "gray-matter";
import { marked } from "marked";

const ROOT = process.cwd();

export const BRAND_TABS = [
  { key: "business", label: "Business" },
  { key: "customers", label: "Customers" },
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
  const name = clean(biz.name) || "My business";
  const background = color(look.background, "#FFFFFF");
  const text = color(look.text, "#111111");
  const logo = clean(look.logo);
  return {
    name,
    tagline: clean(biz.tagline),
    website: clean(biz.website),
    type: clean(biz.type),
    language: clean(biz.language),
    owner: clean(owner.name).replace(/\s*\(.*\)\s*$/, ""),
    primary: color(look.primary, "#111111"),
    accent: color(look.accent, "#F26B1D"),
    background,
    text,
    surface: luminance(background) > 0.5 ? "#FFFFFF" : mix(background, text, 0.07),
    headingFont: clean(look.heading_font) || "Inter",
    bodyFont: clean(look.body_font) || "Inter",
    // Trusted as written: public/ is not part of the server bundle online, so it cannot be checked there
    logo: !logo ? "" : /^https?:\/\//.test(logo) ? logo : logo.startsWith("/") ? logo : `/${logo}`,
  };
});

function rgb(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function luminance(hex) {
  const [r, g, b] = rgb(hex).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function mix(a, b, t) {
  const A = rgb(a);
  const B = rgb(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
// Black or white text, whichever reads best on a colour.
export function onColor(hex) {
  return luminance(hex) > 0.6 ? "#111111" : "#FFFFFF";
}

export function fontsHref(b) {
  const fams = [...new Set([b.headingFont, b.bodyFont])]
    .map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@300;400;500;600;700`)
    .concat(["family=DM+Mono:wght@400;500"])
    .join("&");
  return `https://fonts.googleapis.com/css2?${fams}&display=swap`;
}

// ---------- team ----------

export const ROLE_ICON = {
  "chief-of-staff": "star",
  website: "globe",
  ads: "megaphone",
  content: "pen",
  research: "search",
  support: "chat",
  video: "film",
  email: "mail",
  creators: "users",
  leads: "target",
};

export const roles = cache(() => {
  const dir = path.join(ROOT, "roles");
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && f !== "README.md")
    .map((f) => {
      const { data, content } = readMd(path.join(dir, f));
      return {
        role: clean(data.role) || f.replace(/\.md$/, ""),
        title: clean(data.title),
        suggestedName: clean(data.suggested_name),
        tabs: Array.isArray(data.tabs) ? data.tabs.map(clean) : [],
        fits: Array.isArray(data.fits) ? data.fits.map(clean) : [],
        mission: firstParagraph(section(content, "Mission")),
      };
    })
    .sort((a, b) => a.title.localeCompare(b.title));
});

export function roleOf(role) {
  if (role === "chief-of-staff") return { role, title: "Chief of staff", tabs: [] };
  return roles().find((r) => r.role === role) || { role, title: role ? role[0].toUpperCase() + role.slice(1) : "", tabs: [] };
}

export const team = cache(() => {
  const dir = path.join(ROOT, "team");
  if (!fs.existsSync(dir)) return [];
  const people = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .map((f) => {
      const { data, content } = readMd(path.join(dir, f));
      const slug = f.replace(/\.md$/, "");
      const role = clean(data.role);
      const r = roleOf(role);
      const tabs = Array.isArray(data.tabs) && data.tabs.length ? data.tabs.map(clean) : r.tabs;
      return {
        slug,
        name: clean(data.name) || slug,
        role,
        title: r.title,
        icon: ROLE_ICON[role] || "user",
        status: clean(data.status) || "active",
        hired: clean(data.hired),
        tabs: tabs.map((label) => ({ key: slugify(label), label })),
        mission: firstParagraph(section(content, "Mission")),
        jobs: listItems(section(content, "Good first jobs for this business")),
        plan: section(content, "Team plan"),
        content,
      };
    });
  return people.sort((a, b) =>
    a.role === "chief-of-staff" ? -1 : b.role === "chief-of-staff" ? 1 : a.hired.localeCompare(b.hired)
  );
});

export function teammate(slug) {
  return team().find((p) => p.slug === slug);
}
export function chief() {
  return team().find((p) => p.role === "chief-of-staff");
}
export function teammates() {
  return team().filter((p) => p.role !== "chief-of-staff");
}

// ---------- work ----------

export const workFiles = cache(() => {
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
      out.push({
        id: `${who}/${file}`,
        who,
        file,
        title: clean(data.title) || file,
        by: clean(data.by) || who,
        date: clean(data.date) || file.slice(0, 10),
        kind: slugify(clean(data.kind)),
        fileStatus: clean(data.status) || "done",
        picked: clean(data.picked),
        summary: clean(data.summary),
        images: images(content),
        options: options(content),
        content,
      });
    }
  }
  return out.sort((a, b) => (b.date + b.file).localeCompare(a.date + a.file));
});

// The owner's choices: what the files say, with any newer click from the HQ on top.
export function withDecisions(items, state) {
  return items.map((w) => {
    const d = state.decisions.get(w.id);
    let status = w.fileStatus;
    let picked = w.picked;
    if (d) {
      if (d.value === "open") {
        status = w.options.length ? "proposal" : "draft";
        picked = "";
      } else if (/^\d+$/.test(d.value)) {
        status = "picked";
        picked = d.value;
      } else status = d.value;
    }
    return { ...w, status, picked, decision: d || null, waiting: status === "proposal" || status === "draft" };
  });
}

function images(content) {
  return [...content.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)].map((m) => ({ alt: m[1], src: m[2] }));
}

// "## Options" with a numbered list: each item is one choice the owner can pick.
function options(content) {
  const body = section(content, "Options?");
  if (!body) return [];
  const out = [];
  for (const line of body.split("\n")) {
    const m = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    if (!m) continue;
    const text = m[2].trim();
    const bold = text.match(/^\*\*(.+?)\*\*/);
    out.push({ n: m[1], title: (bold ? bold[1] : text.split(/[.:]/)[0]).trim(), text: text.replace(/\*\*/g, "") });
  }
  return out;
}

// ---------- needs you, requests, log ----------

export function needsYou(state) {
  const { content } = baseFile("needs-you");
  const items = [];
  for (const line of content.split("\n")) {
    const m = line.match(/^\s*-\s\[( |x|X)\]\s+(.*)$/);
    if (!m) continue;
    const text = m[2].trim();
    const who = (text.match(/\(([^)]+)\)\s*$/) || [])[1] || "";
    const t = state.ticks.get(text);
    const done = t ? t.value === "done" : m[1] !== " ";
    items.push({ text, label: text.replace(/\s*\([^)]+\)\s*$/, ""), who, done });
  }
  return items;
}

export function requests(state) {
  const out = [];
  for (const line of baseFile("inbox").content.split("\n")) {
    const m = line.match(/^\s*-\s\[( |x|X)\]\s+(.*)$/);
    if (!m) continue;
    const parts = m[2].split("|").map((s) => s.trim());
    const [date, forWho, ...rest] = parts.length >= 3 ? parts : ["", "", m[2]];
    out.push({ date, for: forWho.replace(/^for\s+/i, ""), text: rest.join(" | "), status: m[1] === " " ? "with the team" : "done" });
  }
  for (const r of state.requests) {
    if (r.synced) continue;
    const p = teammate(r.target);
    out.push({ date: clean(r.at), for: p ? p.name : "Chief of staff", text: r.note, status: "new" });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

export function logLines(state) {
  const out = [];
  for (const line of baseFile("log").content.split("\n")) {
    const parts = line.split("|").map((s) => s.trim());
    if (parts.length < 4 || !/^\d{4}-\d{2}-\d{2}/.test(parts[0])) continue;
    out.push({ date: parts[0], who: parts[1], verdict: parts[2], what: parts[3], why: parts.slice(4).join(" | ").replace(/^Why:\s*/i, "") });
  }
  const work = workFiles();
  for (const d of state.decisions.values()) {
    if (d.synced || d.value === "open") continue;
    const w = work.find((x) => x.id === d.target);
    if (!w) continue;
    out.push({ date: clean(d.at), who: w.by, verdict: verdictOf(d.value), what: w.title, why: d.note || "", fresh: true });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}

export function verdictOf(value) {
  if (/^\d+$/.test(value)) return `picked option ${value}`;
  return value === "wiped" ? "rejected" : value;
}

// ---------- helpers ----------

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
