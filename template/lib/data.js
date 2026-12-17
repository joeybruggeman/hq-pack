// Snapshots written by Claude: numbers and landing pages (skill hq-numbers), creatives and naming rules (skill hq-creatives).
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";

function readJson(name) {
  try {
    return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", name), "utf8"));
  } catch {
    return null;
  }
}

export const numbers = cache(() => {
  const n = readJson("numbers.json");
  if (!n) return null;
  const days = n.shop?.days || [];
  // The day the numbers were loaded was not over yet: leave it out, so every figure and the chart use the same full days.
  const loaded = String(n.updated || new Date().toISOString()).slice(0, 10);
  const done = days.filter((d) => d.date < loaded);
  const sum = (list, k) => list.reduce((a, d) => a + (Number(d[k]) || 0), 0);
  const last7 = done.slice(-7);
  const prev7 = done.slice(-14, -7);
  const weeks = n.ads?.weeks || [];
  const lastWeek = weeks[weeks.length - 1];
  const prevWeek = weeks[weeks.length - 2];
  const kpi = {
    sales: sum(last7, "sales"),
    salesPrev: sum(prev7, "sales"),
    orders: sum(last7, "orders"),
    ordersPrev: sum(prev7, "orders"),
    spend: lastWeek ? lastWeek.spend : null,
    spendPrev: prevWeek ? prevWeek.spend : null,
  };
  kpi.aov = kpi.orders ? kpi.sales / kpi.orders : null;
  kpi.cpo = kpi.spend != null && kpi.orders ? kpi.spend / kpi.orders : null;
  kpi.cpoPrev = kpi.spendPrev != null && kpi.ordersPrev ? kpi.spendPrev / kpi.ordersPrev : null;
  const c = n.shop?.customers28d;
  kpi.returning = c && c.new + c.returning ? c.returning / (c.new + c.returning) : null;
  return { ...n, shop: n.shop ? { ...n.shop, days: done } : n.shop, kpi, hasAds: Boolean(lastWeek) };
});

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
