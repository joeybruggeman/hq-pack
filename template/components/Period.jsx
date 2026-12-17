"use client";
// The date filter: Today, Yesterday, 7, 14, 30 days, Max or own dates. The choice stays while you click through the pages.
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { COOKIE, PERIODS } from "@/lib/period";
import { Icon } from "@/components/Icon";

export function Period({ p, loaded }) {
  const router = useRouter();
  const [busy, start] = useTransition();
  const [picked, setPicked] = useState(p.key);
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(p.from);
  const [to, setTo] = useState(p.to);
  const box = useRef(null);

  useEffect(() => { setPicked(p.key); setFrom(p.from); setTo(p.to); }, [p.key, p.from, p.to]);
  useEffect(() => {
    // On a phone the row scrolls sideways: bring the chosen one into view.
    const row = box.current?.querySelector(".seg");
    const on = row?.querySelector(".on");
    if (on) row.scrollLeft = on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2;
  }, [picked]);
  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (e.key === "Escape" || (e.type === "pointerdown" && !box.current?.contains(e.target))) setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", away);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", away); };
  }, [open]);

  function choose(key, value = key) {
    document.cookie = `${COOKIE}=${value}; path=/; max-age=43200; samesite=lax`;
    setPicked(key);
    setOpen(false);
    start(() => router.refresh());
  }

  const ok = from && to && from <= to;
  return (
    <div className={`period${busy ? " busy" : ""}`} ref={box}>
      <div className="seg" role="group" aria-label="Which days">
        {PERIODS.map((x) => (
          <button key={x.key} type="button" aria-pressed={picked === x.key} className={picked === x.key ? "on" : ""} onClick={() => choose(x.key)}>{x.label}</button>
        ))}
        <button type="button" aria-pressed={picked === "custom"} aria-expanded={open} className={picked === "custom" ? "on" : ""} onClick={() => setOpen(!open)}><Icon name="calendar" size={14} /> Custom</button>
      </div>
      {open ? (
        <form className="period-pop" onSubmit={(e) => { e.preventDefault(); if (ok) choose("custom", `${from}_${to}`); }}>
          <label>From<input type="date" value={from} min={p.first || undefined} max={p.last || undefined} onChange={(e) => setFrom(e.target.value)} /></label>
          <label>To<input type="date" value={to} min={from || p.first || undefined} max={p.last || undefined} onChange={(e) => setTo(e.target.value)} /></label>
          <button type="submit" className="pill-btn dark" disabled={!ok}>Show</button>
        </form>
      ) : null}
    </div>
  );
}
