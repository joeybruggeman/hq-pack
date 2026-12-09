// npm run sync: writes what the owner clicked in the HQ into the files, so every teammate sees it.
//   tick     -> hq/needs-you.md  (- [ ] becomes - [x], or back)
//   decide   -> the work file's status (picked, kept, wiped) and one line in hq/log.md
//   request  -> a new line in hq/inbox.md
// Then it prints what changed, for the Chief of staff. It never prints keys.
// Needs DATABASE_URL in .env.development.local (`npx --yes vercel@54.14.2 env pull .env.development.local`).
import fs from "node:fs";
import path from "node:path";
import { neon } from "@neondatabase/serverless";

const ROOT = process.cwd();
for (const f of [".env.development.local", ".env.local"]) {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const URL = process.env.DATABASE_URL || process.env.POSTGRES_URL;
// Without a database, clicks made on this computer (npm run dev) sit in .hq-clicks.json
const LOCAL = path.join(ROOT, ".hq-clicks.json");
let sql = null;
let rows;
if (URL) {
  sql = neon(URL);
  await sql`CREATE TABLE IF NOT EXISTS hq_events (id SERIAL PRIMARY KEY, at TIMESTAMPTZ NOT NULL DEFAULT now(), kind TEXT NOT NULL, target TEXT NOT NULL DEFAULT '', value TEXT NOT NULL DEFAULT '', note TEXT NOT NULL DEFAULT '', synced BOOLEAN NOT NULL DEFAULT false)`;
  rows = await sql`SELECT id, at, kind, target, value, note FROM hq_events WHERE synced = false ORDER BY id`;
} else if (fs.existsSync(LOCAL)) {
  rows = JSON.parse(fs.readFileSync(LOCAL, "utf8")).filter((r) => !r.synced);
} else {
  console.log("No database for this HQ yet, so there is nothing to sync. (The HQ buttons are off online.)");
  process.exit(0);
}
if (!rows.length) {
  console.log("Nothing new from the HQ.");
  process.exit(0);
}

const read = (rel) => (fs.existsSync(path.join(ROOT, rel)) ? fs.readFileSync(path.join(ROOT, rel), "utf8") : "");
const write = (rel, text) => fs.writeFileSync(path.join(ROOT, rel), text);
const day = (at) => new Date(at).toISOString().slice(0, 10);
const oneLine = (s) => String(s || "").replace(/\s+/g, " ").replace(/\|/g, "/").trim();
const teamName = (slug) => {
  const card = read(`team/${slug}.md`);
  return (card.match(/^name:\s*"?([^"\n]+)"?/m) || [])[1] || slug;
};
function front(text, key) {
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) return "";
  return ((fm[1].match(new RegExp(`^${key}:\\s*(.*)$`, "m")) || [])[1] || "").replace(/#.*$/, "").replace(/^["']|["']$/g, "").trim();
}
function setFront(text, key, value) {
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) return text;
  let body = fm[1];
  const re = new RegExp(`^${key}:.*$`, "m");
  if (value === null) body = body.replace(new RegExp(`^${key}:.*\\n?`, "m"), "");
  else if (re.test(body)) body = body.replace(re, `${key}: ${value}`);
  else body += `\n${key}: ${value}`;
  return text.replace(fm[0], `---\n${body.replace(/\n+$/, "")}\n---`);
}

const report = [];
const ids = [];
for (const e of rows) {
  if (e.kind === "tick") {
    const file = "hq/needs-you.md";
    const text = read(file);
    const esc = e.target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`^(\\s*-\\s)\\[[ xX]\\](\\s+${esc}\\s*)$`, "m");
    if (re.test(text)) {
      write(file, text.replace(re, `$1[${e.value === "done" ? "x" : " "}]$2`));
      report.push(`${e.value === "done" ? "Done" : "Open again"}: ${e.target}`);
    }
  } else if (e.kind === "decide") {
    const file = `work/${e.target}.md`;
    let text = read(file);
    if (!text) {
      ids.push(e.id);
      continue;
    }
    const title = front(text, "title") || e.target;
    const by = front(text, "by") || e.target.split("/")[0];
    let verdict;
    if (e.value === "open") {
      text = setFront(text, "status", /^##\s+Options?\s*$/m.test(text) ? "proposal" : "draft");
      text = setFront(text, "picked", null);
      verdict = null;
      report.push(`Changed their mind, waiting again: ${title} (${by})`);
    } else if (/^\d+$/.test(e.value)) {
      text = setFront(setFront(text, "status", "picked"), "picked", e.value);
      verdict = `picked option ${e.value}`;
    } else {
      text = setFront(text, "status", e.value);
      verdict = e.value === "wiped" ? "rejected" : "kept";
    }
    write(file, text);
    if (verdict) {
      const log = read("hq/log.md").replace(/\n*$/, "\n");
      write("hq/log.md", `${log}${day(e.at)} | ${by} | ${verdict} | ${oneLine(title)} | Why: ${oneLine(e.note) || "no reason given"}\n`);
      report.push(`${by}: ${title}: owner ${verdict}${e.note ? ` ("${oneLine(e.note)}")` : ""}`);
    }
  } else if (e.kind === "request") {
    const who = e.target ? teamName(e.target) : "Chief of staff";
    const inbox = read("hq/inbox.md") || "# Inbox\n\n";
    write("hq/inbox.md", `${inbox.replace(/\n*$/, "\n")}- [ ] ${day(e.at)} | for ${who} | ${oneLine(e.note)}\n`);
    report.push(`New request for ${who}: ${oneLine(e.note)}`);
  }
  ids.push(e.id);
}
if (ids.length && sql) await sql`UPDATE hq_events SET synced = true WHERE id = ANY(${ids})`;
if (ids.length && !sql) {
  const all = JSON.parse(fs.readFileSync(LOCAL, "utf8"));
  fs.writeFileSync(LOCAL, JSON.stringify(all.map((r) => (ids.includes(r.id) ? { ...r, synced: true } : r)), null, 1));
}
console.log(`From the HQ (${report.length}):\n` + report.map((r) => `- ${r}`).join("\n"));
console.log("\nNext: act on these, then commit and push.");
