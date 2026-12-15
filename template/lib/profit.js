// The profit calculation, used by the Numbers, Profit page in the browser (so a changed cost shows its effect at once).
// data/profit.json = what the shop and Meta say per day (skill hq-numbers). data/costs.json = what things cost the owner.
// All costs are without VAT. Nothing is guessed: a cost nobody gave is left out and reported in `missing`.

export const num = (v) => {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).trim().replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/** What one unit costs: the owner's own figure first, then the cost per item in Shopify. */
export function unitCost(product, costs) {
  const own = num(costs?.products?.[product.id]);
  return own ?? num(product.shopifyCost);
}

/** VAT inside an amount that includes it: 121 at 21% holds 21. */
const vatInside = (gross, rate) => (gross * rate) / (100 + rate);

const daysInMonth = (date) => new Date(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)), 0)).getUTCDate();

export function profit(data, costs = {}) {
  const products = new Map((data?.products || []).map((p) => [String(p.id), p]));
  const mode = costs.vat?.mode;
  const rate = num(costs.vat?.rate);
  const ship = num(costs.shippingPerOrder);
  const pack = num(costs.packagingPerOrder);
  const feePct = num(costs.feePercent);
  const feeFix = num(costs.feeFixed);
  const monthly = (costs.monthly || []).reduce((a, m) => a + (num(m.amount) || 0), 0);
  const noCost = new Map(); // product id -> units sold without a known cost

  const days = (data?.days || []).map((d) => {
    const sales = d.sales || 0;
    const orders = d.orders || 0;
    const vat = mode === "rate" && rate !== null ? vatInside(sales, rate) : d.vat || 0;
    let goods = 0;
    for (const [id, qty] of Object.entries(d.items || {})) {
      const c = unitCost(products.get(id) || { id }, costs);
      if (c === null) noCost.set(id, (noCost.get(id) || 0) + qty);
      else goods += c * qty;
    }
    const shipping = orders * ((ship || 0) + (pack || 0));
    const fees = (sales * (feePct || 0)) / 100 + orders * (feeFix || 0);
    const ads = d.ads || 0;
    const fixed = monthly / daysInMonth(d.date);
    const before = sales - vat - goods - shipping - fees; // what the orders leave to pay for ads and fixed costs
    return { date: d.date, orders, sales, vat, goods, shipping, fees, ads, fixed, before, profit: before - ads - fixed };
  });

  const missing = [];
  if (!mode || (mode === "rate" && rate === null)) missing.push({ key: "vat", label: "how your VAT works" });
  if (ship === null) missing.push({ key: "shippingPerOrder", label: "shipping per order" });
  if (feePct === null && feeFix === null) missing.push({ key: "fees", label: "payment fees" });
  if (noCost.size) {
    const units = [...noCost.values()].reduce((a, b) => a + b, 0);
    missing.push({ key: "products", label: noCost.size === 1 ? "the cost of 1 product" : `the cost of ${noCost.size} products`, units, ids: [...noCost.keys()] });
  }
  return { days, total: sum(days), last7: sum(days.slice(-7)), prev7: days.length >= 14 ? sum(days.slice(-14, -7)) : null, missing };
}

export function sum(days) {
  const t = { days: days.length, orders: 0, sales: 0, vat: 0, goods: 0, shipping: 0, fees: 0, ads: 0, fixed: 0, before: 0, profit: 0 };
  for (const d of days) for (const k of Object.keys(t)) if (k !== "days") t[k] += d[k];
  const net = t.sales - t.vat;
  return { ...t, net, margin: net > 0 ? t.profit / net : null, perOrder: t.orders ? t.profit / t.orders : null, maxAdsPerOrder: t.orders ? t.before / t.orders : null, adsPerOrder: t.orders ? t.ads / t.orders : null };
}
