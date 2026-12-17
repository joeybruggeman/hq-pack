"use client";
// Notifications on this phone. On an iPhone they only work when the HQ is on the home screen and opened from there.
// On Today: a card at the top while they are off ("top"), and a quiet line at the bottom once they are on ("foot").
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";

const bytes = (b64) => {
  const raw = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};
const call = async (method, data) => {
  const r = await fetch("/api/push", { method, headers: { "Content-Type": "application/json" }, body: data ? JSON.stringify(data) : undefined, keepalive: true });
  const j = await r.json();
  if (!r.ok || j.ready === false) throw new Error(j.error || "off");
  return j;
};
const HIDE = "hq-notify-later";

export function Notify({ place = "top" }) {
  const [state, setState] = useState("loading"); // loading, none, setup, home, off, on, blocked
  const [key, setKey] = useState("");
  const [fresh, setFresh] = useState(false); // turned on just now
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [hidden, setHidden] = useState(false); // "Not now", or turned off: then only the line at the bottom

  useEffect(() => {
    try { setHidden(localStorage.getItem(HIDE) === "1"); } catch {}
    (async () => {
      const installed = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;
      const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
      if (!installed && !iphone && !/Android/.test(navigator.userAgent)) return setState("none"); // a phone thing: nothing on a computer
      const server = await (await fetch("/api/push", { cache: "no-store" })).json();
      if (!server.ready) return setState(server.ready === false ? "setup" : "none");
      if (iphone && !installed) return setState("home");
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return setState("none");
      setKey(server.publicKey);
      const reg = await navigator.serviceWorker.register("/sw.js");
      if (Notification.permission === "denied") return setState("blocked");
      const sub = await reg.pushManager.getSubscription();
      setState(sub && Notification.permission === "granted" ? "on" : "off");
    })().catch(() => setState("none"));
  }, []);

  const work = (fn) => async () => {
    setBusy(true);
    setNote("");
    try {
      await fn();
    } catch {
      setNote("That did not work. Try again.");
    }
    setBusy(false);
  };
  const device = async () => (await navigator.serviceWorker.ready).pushManager.getSubscription();

  const test = work(async () => {
    setNote("Lock your phone. It comes in about 5 seconds.");
    const sub = await device();
    const r = await call("PUT", { endpoint: sub?.endpoint || "none" });
    setNote(r.sent ? "Sent." : "It did not arrive. Turn notifications off and on again.");
  });
  const on = work(async () => {
    if ((await Notification.requestPermission()) !== "granted") return setState(Notification.permission === "denied" ? "blocked" : "off");
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(key) }));
    await call("POST", sub.toJSON());
    setFresh(true);
    setState("on");
  });
  const off = work(async () => {
    const sub = await device();
    if (sub) {
      await call("DELETE", { endpoint: sub.endpoint });
      await sub.unsubscribe();
    }
    setFresh(false);
    setState("off");
    later();
  });
  const later = () => {
    try { localStorage.setItem(HIDE, "1"); } catch {}
    setHidden(true);
  };

  if (state === "loading" || state === "none") return null;
  if (place === "foot") {
    if (state === "off" && hidden) return (
      <p className="notify-foot">
        <Icon name="bell" size={14} /> <span>{note || "Notifications are off for this phone."}</span>
        <button type="button" onClick={on} disabled={busy}>Turn on</button>
      </p>
    );
    if (state !== "on") return null;
    return (
      <p className="notify-foot">
        <Icon name="bell" size={14} /> <span>{note || "Notifications are on for this phone."}</span>
        <button type="button" onClick={test} disabled={busy}>Send a test</button>
        <button type="button" onClick={off} disabled={busy}>Turn off</button>
      </p>
    );
  }
  if (state === "on" && !fresh) return null;
  if (hidden && state !== "on") return null;

  const SAY = {
    off: ["Get your numbers on your phone", "A notification with yesterday's sales, orders and ad spend, as soon as your numbers are in."],
    on: ["Notifications are on", "Send yourself one, to see how it looks."],
    blocked: ["Notifications are blocked", "On your phone, open Settings, Notifications, find your HQ and allow them. Then open your HQ again."],
    home: ["Put your HQ on your home screen", "Tap Share, then Add to Home Screen. Open it from there to turn on notifications."],
    setup: ["Want your numbers as a notification?", "Tell Claude on your computer: “set up notifications for my HQ”."],
  };
  const [title, text] = SAY[state];
  return (
    <section className="panel notify" aria-live="polite">
      <span className="nav-ico t-lilac"><Icon name="bell" size={17} /></span>
      <div>
        <b>{title}</b>
        <p className="small">{note || text}</p>
      </div>
      {state === "off" ? <button type="button" className="pill-btn dark" onClick={on} disabled={busy}>{busy ? "One moment" : "Turn on notifications"}</button> : null}
      {state === "on" ? <button type="button" className="pill-btn dark" onClick={test} disabled={busy}>Send a test</button> : null}
      {state === "off" || state === "home" || state === "setup" ? <button type="button" className="pill-btn" onClick={later}>Not now</button> : null}
    </section>
  );
}
