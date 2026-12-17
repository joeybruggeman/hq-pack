// Notifications on the owner's phone. The phones that said yes, and the keys that sign the messages, live in the HQ's own
// private Vercel Blob store. No store connected: notifications are simply not set up yet (skill hq-numbers, part 7).
import { createHash } from "node:crypto";
import webpush from "web-push";
import { del, get, list, put } from "@vercel/blob";

const DEVICES = "push/devices/";
const KEYS = "push/keys.json";
const PRIVATE = { access: "private", contentType: "application/json", addRandomSuffix: false };

export const pushReady = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

async function read(path) {
  const r = await get(path, { access: "private", useCache: false });
  return r?.stream ? JSON.parse(await new Response(r.stream).text()) : null;
}

async function keys() {
  const old = await read(KEYS);
  if (old) return old;
  try {
    const made = webpush.generateVAPIDKeys();
    await put(KEYS, JSON.stringify(made), { ...PRIVATE, allowOverwrite: false });
    return made;
  } catch {
    return read(KEYS); // two phones at the same moment: the first one made them
  }
}
export const publicKey = async () => (await keys()).publicKey;

// Only the push services of Apple, Google, Mozilla and Microsoft: the HQ never sends to another address.
const SERVICES = [/(^|\.)push\.apple\.com$/, /^fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)notify\.windows\.com$/];
export function validDevice(s) {
  try {
    const u = new URL(s.endpoint);
    return u.protocol === "https:" && SERVICES.some((r) => r.test(u.hostname)) && typeof s.keys.p256dh === "string" && typeof s.keys.auth === "string";
  } catch {
    return false;
  }
}

const file = (endpoint) => `${DEVICES}${createHash("sha256").update(endpoint).digest("hex")}.json`;
export const addDevice = (s) => put(file(s.endpoint), JSON.stringify({ endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }), { ...PRIVATE, allowOverwrite: true });
export const dropDevice = (endpoint) => del(file(endpoint));

// Sends to every phone, or to one. A phone that is gone is forgotten. Returns how many got it.
export async function push(message, site, endpoint) {
  const k = await keys();
  const paths = endpoint ? [file(endpoint)] : (await list({ prefix: DEVICES, limit: 100 })).blobs.map((b) => b.pathname);
  const results = await Promise.all(paths.map(async (path) => {
    const s = await read(path).catch(() => null);
    if (!s) return 0;
    try {
      await webpush.sendNotification(s, JSON.stringify(message), { TTL: 12 * 3600, urgency: "high", vapidDetails: { subject: site, ...k } });
      return 1;
    } catch (e) {
      if (e.statusCode === 404 || e.statusCode === 410) await del(path).catch(() => {});
      else console.error("push failed", e.statusCode || e.name);
      return 0;
    }
  }));
  return results.reduce((a, b) => a + b, 0);
}
