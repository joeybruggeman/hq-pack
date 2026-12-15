// node tests/profit.test.mjs : the profit calculation, on made-up numbers that are easy to check by hand.
import { profit, num, unitCost } from "../template/lib/profit.js";
let bad = 0, n = 0;
const is = (name, got, want) => { n++; const ok = typeof want === "number" ? Math.abs(got - want) < 0.005 : JSON.stringify(got) === JSON.stringify(want); if (!ok) { bad++; console.log("FAIL", name, "got", got, "want", want); } else console.log("ok  ", name); };

const day = (o = {}) => ({ date: "2026-11-10", orders: 2, sales: 121, vat: 10, ads: 20, items: { a: 2, b: 1 }, ...o });
const data = { days: [day()], products: [{ id: "a", title: "A", shopifyCost: 5 }, { id: "b", title: "B", shopifyCost: null }] };
const costs = { vat: { mode: "rate", rate: 21 }, shippingPerOrder: 6, packagingPerOrder: 1, feePercent: 2, feeFixed: 0.25, products: { b: 4 }, monthly: [{ name: "Apps", amount: 30 }] };

let r = profit(data, costs);
// 121 - 21 VAT - (2x5 + 4) goods - 2x7 shipping - (2.42 + 0.50) fees = 69.08 ; - 20 ads - 1 fixed (30 a month, 30 days) = 48.08
is("profit of one day", r.total.profit, 48.08);
is("left before ads, per order", r.total.maxAdsPerOrder, 34.54);
is("margin is on sales without VAT", r.total.margin, 0.4808);
is("nothing missing", r.missing, []);
is("VAT as Shopify recorded it", profit(data, { ...costs, vat: { mode: "shopify" } }).total.vat, 10);
is("the owner's cost wins from Shopify's", unitCost({ id: "a", shopifyCost: 5 }, { products: { a: "7,5" } }), 7.5);
is("a comma works", num("9,50"), 9.5);
is("an empty field is unknown, not zero", num(""), null);
is("zero is a real cost", num("0"), 0);
is("text is unknown", num("abc"), null);
r = profit(data, {});
is("without costs it says what is missing", r.missing.map((m) => m.key), ["vat", "shippingPerOrder", "fees", "products"]);
is("and how many units have no cost", r.missing[3].units, 1);
is("a product the shop no longer has counts as missing", profit({ days: [day({ items: { z: 3 } })], products: [] }, costs).missing[0].units, 3);
is("no orders gives no per-order number", profit({ days: [day({ orders: 0, sales: 0, vat: 0, items: {} })], products: [] }, costs).total.perOrder, null);
is("a refund day can be negative", profit({ days: [day({ orders: 0, sales: -50, items: {}, ads: 0 })], products: [] }, { ...costs, monthly: [] }).total.profit < 0, true);
is("no week before without 14 days", profit(data, costs).prev7, null);
is("no data at all", profit(null, {}).total.profit, 0);
console.log(`${n - bad}/${n} passed`);
process.exit(bad ? 1 : 0);
