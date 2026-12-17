// Notifications: is it set up (GET), this phone on (POST), this phone off (DELETE), send (PUT). Behind the HQ password (middleware).
import { NextResponse } from "next/server";
import { addDevice, dropDevice, publicKey, push, pushReady, validDevice } from "@/lib/push";
import { dayText } from "@/lib/notify-text.mjs";
import { numbersFile } from "@/lib/data";
import { now } from "@/lib/today";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

const json = (data, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const site = (req) => `https://${new URL(req.url).host}`;
const body = (req) => req.json().catch(() => ({}));
const text = (v, max) => String(v || "").trim().slice(0, max);

async function safe(work) {
  if (!process.env.HQ_PASSWORD || !pushReady()) return json({ ready: false });
  try {
    return await work();
  } catch (e) {
    console.error("push", e.name);
    return json({ error: "That did not work. Try again." }, 500);
  }
}

export const GET = () => safe(async () => json({ ready: true, publicKey: await publicKey() }));

export const POST = (req) => safe(async () => {
  const s = await body(req);
  if (!validDevice(s)) return json({ error: "This phone cannot get notifications." }, 400);
  await addDevice(s);
  return json({ ok: true });
});

export const DELETE = (req) => safe(async () => {
  const { endpoint } = await body(req);
  if (endpoint) await dropDevice(String(endpoint));
  return json({ ok: true });
});

// With an endpoint: a test to that phone, after a few seconds so the owner can lock it. Without: a message to all their phones.
export const PUT = (req) => safe(async () => {
  const b = await body(req);
  if (b.endpoint) {
    await new Promise((r) => setTimeout(r, 5000));
    const day = dayText(numbersFile(), now());
    const message = day || { title: "It works", body: "Your numbers will show up here.", url: "/" };
    return json({ sent: await push(message, site(req), String(b.endpoint)) });
  }
  const message = { title: text(b.title, 80), body: text(b.body, 240), url: /^\/(?!\/)/.test(b.url || "") ? b.url : "/" };
  if (!message.title) return json({ error: "No message." }, 400);
  return json({ sent: await push(message, site(req)) });
});
