// Snapshots written by Claude (skill hq-numbers): the owner's numbers and their market.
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
  const done = days.length && days[days.length - 1].date === new Date().toISOString().slice(0, 10) ? days.slice(0, -1) : days;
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
  return { ...n, kpi, hasAds: Boolean(lastWeek) };
});

export const market = cache(() => readJson("market.json"));

export function money(v, currency = "EUR", digits = 0) {
  if (v == null || Number.isNaN(v)) return "n/a";
  return new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: digits, minimumFractionDigits: digits }).format(v);
}

export function change(now, before) {
  if (!before || now == null) return null;
  return Math.round(((now - before) / before) * 100);
}
