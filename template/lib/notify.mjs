// node lib/notify.mjs : sends yesterday's numbers to the phones that turned notifications on. Run it in the HQ folder,
// after a refresh. Once per day; "--again" sends it once more. The password is read from .env.local and never shown.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dayText } from "./notify-text.mjs";

const stop = (why) => { console.log(why); process.exit(0); };
const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const MARK = ".hq-notified";

if (!existsSync("data/notify.json")) stop("Notifications are not set up for this HQ.");
const address = String(json("data/notify.json").address || "").replace(/\/$/, "");
if (!/^https:\/\/[\w.-]+$/.test(address)) stop("data/notify.json has no correct address.");
const line = existsSync(".env.local") ? readFileSync(".env.local", "utf8").split("\n").find((l) => l.startsWith("HQ_PASSWORD=")) : "";
const password = (line || "").slice("HQ_PASSWORD=".length).trim().replace(/^(["'])(.*)\1$/, "$2");
if (!password) stop("No HQ_PASSWORD in .env.local.");

// The same value as lib/session.js makes for the login cookie.
const session = createHash("sha256").update(`hq-session:${password}`).digest("hex");
const today = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Brussels" });
const m = dayText(json("data/numbers.json"), today);
if (!m || !m.fresh) stop("Yesterday is not in the numbers yet, so nothing was sent.");
if (!process.argv.includes("--again") && existsSync(MARK) && readFileSync(MARK, "utf8").trim() === m.date) stop("Already sent for yesterday.");

const r = await fetch(`${address}/api/push`, {
  method: "PUT", redirect: "manual",
  headers: { "Content-Type": "application/json", Cookie: `hq_session=${session}` },
  body: JSON.stringify({ title: m.title, body: m.body, url: m.url }),
});
if (r.status >= 300 && r.status < 400) stop("The HQ did not accept the password in .env.local. It is not the same as the one in Vercel.");
const out = await r.json().catch(() => ({}));
if (out.ready === false) stop("The HQ online has no storage for notifications yet.");
if (!r.ok) stop(`Not sent (${r.status}).`);
if (out.sent) writeFileSync(MARK, m.date);
console.log(out.sent ? `Sent to ${out.sent} ${out.sent === 1 ? "phone" : "phones"}.` : "No phone has notifications on.");
