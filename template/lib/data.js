// Snapshots written by Claude: numbers and landing pages (skill hq-numbers), creatives and naming rules (skill hq-creatives).
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { around, inside, period, span } from "@/lib/period";

function readJson(name) {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", name), "utf8"));
  } catch {
    return null;
  }
}

// The numbers for the days the owner picked (lib/period.js). `pick` is what lib/today.js reads from the date filter.
export function numbers(pick, now) {
  const n = numbersFile();
  if (!n) return null;
  const all = n.shop?.days || [];
  const loaded = String(n.updated || now).slice(0, 10);
  const p = period(pick, all, loaded, now);
  const sales = (r) => (r ? total(inside(all, r), "sales") : null);
  const orders = (r) => (r ? total(inside(all, r), "orders") : null);
  const now_ = p.missing ? null : p;
  const a = adsIn(n.ads, now_);
  const b = adsIn(n.ads, p.prev);
  const kpi = { sales: sales(now_), salesPrev: sales(p.prev), orders: orders(now_), ordersPrev: orders(p.prev), spend: a?.spend ?? null, spendPrev: b?.spend ?? null, purchases: a?.purchases ?? null, value: a?.value ?? null };
  kpi.aov = kpi.orders ? kpi.sales / kpi.orders : null;
  kpi.cpo = kpi.spend != null && kpi.orders ? kpi.spend / kpi.orders : null;
  kpi.cpoPrev = kpi.spendPrev != null && kpi.ordersPrev ? kpi.spendPrev / kpi.ordersPrev : null;
  const mine = inside(all, now_);
  const split = mine.length && mine.every((d) => d.new != null);
  const c = split ? { new: total(mine, "new"), returning: total(mine, "returning"), label: p.label } : n.shop?.customers28d ? { ...n.shop.customers28d, label: "last 28 days" } : null;
  const buyers = c && c.new + c.returning ? c : null;
  kpi.returning = buyers ? buyers.returning / (buyers.new + buyers.returning) : null;
  // Conversion rate = visits that ended in an order ÷ visits, both as the shop counts them (since 2.3).
  const visits = (r) => {
    const l = inside(all, r);
    if (!l.length || !l.every((d) => d.sessions != null)) return null;
    const steps = l.every((d) => d.carts != null && d.reached != null);
    return { n: total(l, "sessions"), done: total(l, "checkouts"), carts: steps ? total(l, "carts") : null, reached: steps ? total(l, "reached") : null };
  };
  const v = visits(now_);
  const vPrev = p.prev ? visits(p.prev) : null;
  Object.assign(kpi, { visits: v?.n ?? null, visitsPrev: vPrev?.n ?? null, checkouts: v?.done ?? null, conv: v?.n ? (v.done / v.n) * 100 : null, convPrev: vPrev?.n ? (vPrev.done / vPrev.n) * 100 : null });
  // The steps a visit goes through, each as a share of all visits (since 2.4).
  const rate = (x, key) => (x?.n && x[key] != null ? (x[key] / x.n) * 100 : null);
  const funnel = v?.n && v.carts != null ? [["Visits", "n"], ["Added to cart", "carts"], ["Reached checkout", "reached"], ["Finished checkout", "done"]].map(([label, key]) => ({ label, count: v[key], rate: rate(v, key), d: key === "n" ? change(v.n, vPrev?.n) : change(rate(v, key), rate(vPrev, key)) })) : null;
  const chart = p.missing ? [] : around(all, p).map((d) => ({ ...d, conv: d.sessions ? ((d.checkouts || 0) / d.sessions) * 100 : 0 }));
  return { ...n, p, loaded, kpi, buyers, days: mine, chart, funnel, hasVisits: all.some((d) => d.sessions != null), hasAds: Boolean(n.ads?.days?.length || n.ads?.weeks?.length) };
}

// Buyer moments with quotes from reviews (skill hq-moments).
export const moments = cache(() => readJson("moments.json"));
export const numbersFile = cache(() => readJson("numbers.json"));
const total = (list, k) => list.reduce((a, d) => a + (Number(d[k]) || 0), 0);

/** Ad spend in these days. A snapshot from before 2.2 only has weeks: then only whole weeks can be counted. */
export function adsIn(ads, r) {
  if (!ads || !r) return null;
  let rows = null;
  if (ads.days?.length) rows = ads.days[0].date <= r.from ? inside(ads.days, r) : null;
  else {
    const weeks = (ads.weeks || []).filter((w) => w.from >= r.from && w.to <= r.to);
    if (weeks.reduce((a, w) => a + span(w.from, w.to), 0) === span(r.from, r.to)) rows = weeks;
  }
  return rows ? { spend: total(rows, "spend"), purchases: total(rows, "purchases"), value: total(rows, "value") } : null;
}

/** Lists that Claude counted per choice (top ads, landing pages). Own dates have no list of their own: then the 30 days. */
export function listFor(periods, key, fallback) {
  if (periods?.[key]) return { items: periods[key], exact: true };
  return { items: periods?.["30d"] || fallback || [], exact: false };
}

// ---------- naming rules ----------

// The block form of a value: lowercase, no spaces or underscores (kids_mess -> kidsmess), so names split cleanly on "_".
export const block = (v) => String(v || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");

export const conventions = cache(() => {
  const c = readJson("conventions.json") || {};
  return {
    brand: block(c.brand).toUpperCase(),
    products: c.products || [],
    angles: c.angles || [],
    formats: c.formats || [],
    hooks: c.hooks || [],
    pages: c.pages || [],
    nextCode: c.nextCode || 1,
    ready: Boolean(c.brand),
  };
});

/** Meta ad name: BRAND_product_angle_page_code, e.g. SWUBIE_wipes_kidsmess_lp02_c551 (page is lp## or pdp). */
export function adName(conv, { product, angle, page, code }) {
  return [conv.brand || "BRAND", block(product) || "product", block(angle) || "general", block(page) || "pdp", block(code)].join("_");
}

/** The ad's link: the page plus the UTMs, so Shopify can tell which page and which creative sold. */
export function adUrl(conv, { url, product, angle, code }) {
  if (!url) return "";
  const u = new URL(url);
  u.searchParams.set("utm_source", "meta");
  u.searchParams.set("utm_medium", "paid");
  u.searchParams.set("utm_campaign", [conv.brand || "BRAND", block(product) || "product", block(angle) || "general"].join("_"));
  u.searchParams.set("utm_content", block(code));
  return u.toString();
}

// ---------- creative library ----------

export const creatives = cache(() => {
  const d = readJson("creatives.json");
  if (!d) return null;
  const items = (d.items || []).map((c) => {
    const ads = c.ads || [];
    const status = c.status || (ads.some((a) => /active/i.test(a.status || "")) ? "live" : ads.length ? "stopped" : "never");
    return { ...c, ads, status, perf: c.perf || {} };
  });
  return { ...d, items };
});

export function creative(code) {
  return creatives()?.items.find((c) => c.code === code) || null;
}

export function facets(items) {
  const count = (k) => Object.entries(items.reduce((m, c) => (c[k] ? ((m[c[k]] = (m[c[k]] || 0) + 1), m) : m), {})).sort((a, b) => b[1] - a[1]);
  return { angle: count("angle"), format: count("format"), product: count("product"), hook: count("hook"), status: count("status") };
}

// ---------- landing pages ----------

export const pages = cache(() => readJson("pages.json"));

// ---------- profit (the calculation itself is in lib/profit.js) ----------

export const profitData = cache(() => readJson("profit.json"));
export const costs = cache(() => readJson("costs.json") || {});

// ---------- the owner's own pages (skill hq-build) ----------

export const ownPages = cache(() => (readJson("own-pages.json")?.items || []).filter((p) => /^[a-z0-9-]+$/.test(p.slug || "") && p.label));
export const ownData = (slug) => readJson(`own-${slug}.json`);

export function pct(v, digits = 1) {
  if (v == null || Number.isNaN(v)) return "n/a";
  return `${(v * 100).toFixed(digits)}%`;
}

export function money(v, currency = "EUR", digits = 0) {
  if (v == null || Number.isNaN(v)) return "n/a";
  return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v);
}

export function change(now, before) {
  if (!before || now == null) return null;
  return Math.round(((now - before) / before) * 100);
}
