// What the owner clicks in the HQ: ticks on "Needs you", picks and keep/wipe on work, requests to the team.
// One small table in the HQ's own database (Neon, added with `vercel integration add neon`).
// Without a database the HQ still works, read-only, and the buttons say how to turn them on.
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { neon } from "@neondatabase/serverless";

const URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
// On this computer without a database (npm run dev), clicks go to a local file so the buttons can be tried.
const LOCAL = !URL && process.env.NODE_ENV !== "production" ? path.join(process.cwd(), ".hq-clicks.json") : "";
export const dbOn = Boolean(URL || LOCAL);

function localRows() {
  try {
    return JSON.parse(fs.readFileSync(LOCAL, "utf8"));
  } catch {
    return [];
  }
}

let sql;
let ready;
function db() {
  if (!sql) sql = neon(URL);
  return sql;
}
async function ensure() {
  if (!ready) {
    ready = db()`CREATE TABLE IF NOT EXISTS hq_events (
      id SERIAL PRIMARY KEY,
      at TIMESTAMPTZ NOT NULL DEFAULT now(),
      kind TEXT NOT NULL,
      target TEXT NOT NULL DEFAULT '',
      value TEXT NOT NULL DEFAULT '',
      note TEXT NOT NULL DEFAULT '',
      synced BOOLEAN NOT NULL DEFAULT false
    )`.catch((e) => {
      ready = null;
      throw e;
    });
  }
  await ready;
}

export async function addEvent({ kind, target = "", value = "", note = "" }) {
  if (!dbOn) throw new Error("No database");
  if (LOCAL) {
    const rows = localRows();
    rows.push({ id: rows.length + 1, at: new Date().toISOString(), kind, target, value, note, synced: false });
    fs.writeFileSync(LOCAL, JSON.stringify(rows, null, 1));
    return;
  }
  await ensure();
  await db()`INSERT INTO hq_events (kind, target, value, note) VALUES (${kind}, ${target}, ${value}, ${note})`;
}

// Every click, oldest first, folded into the latest state per item.
export const hqState = cache(async () => {
  const state = { on: dbOn, error: false, ticks: new Map(), decisions: new Map(), requests: [] };
  if (!dbOn) return state;
  try {
    const rows = LOCAL ? localRows() : (await ensure(), await db()`SELECT id, at, kind, target, value, note, synced FROM hq_events ORDER BY id`);
    for (const r of rows) {
      const e = { ...r, at: new Date(r.at).toISOString() };
      if (e.kind === "tick") state.ticks.set(e.target, e);
      else if (e.kind === "decide") state.decisions.set(e.target, e);
      else if (e.kind === "request") state.requests.push(e);
    }
  } catch (err) {
    console.error("HQ database:", err.message);
    state.error = true;
  }
  return state;
});
