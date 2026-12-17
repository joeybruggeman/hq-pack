"use client";
// Performance, Profit: the result and the owner's costs on one page. Changing a cost shows its effect at once. The HQ has no
// database, so "save" copies one message for Claude, who writes data/costs.json. Until then the draft stays in this browser.
import { useEffect, useMemo, useState } from "react";
import { profit, num, unitCost } from "@/lib/profit";
import { Tips } from "@/components/Bars";

const DRAFT = "hq-costs-draft";
const cents = (cur) => new Intl.NumberFormat("en-GB", { style: "currency", currency: cur, minimumFractionDigits: 2, maximumFractionDigits: 2 });
const whole = (cur) => new Intl.NumberFormat("en-GB", { style: "currency", currency: cur, maximumFractionDigits: 0 });
const pct = (v) => (v === null ? "n/a" : `${(v * 100).toFixed(1)}%`);
const short = (d) => d.slice(5).split("-").reverse().join("/");

// What is worth saving: numbers as numbers, empty fields left out.
function tidy(c) {
  const out = {};
  if (c.vat?.mode === "shopify") out.vat = { mode: "shopify" };
  if (c.vat?.mode === "rate") out.vat = num(c.vat.rate) === null ? { mode: "rate" } : { mode: "rate", rate: num(c.vat.rate) };
  for (const k of ["shippingPerOrder", "packagingPerOrder", "feePercent", "feeFixed"]) if (num(c[k]) !== null) out[k] = num(c[k]);
  const products = Object.fromEntries(Object.entries(c.products || {}).filter(([, v]) => num(v) !== null).map(([k, v]) => [k, num(v)]).sort(([a], [b]) => a.localeCompare(b)));
  if (Object.keys(products).length) out.products = products;
  const monthly = (c.monthly || []).filter((m) => m.name?.trim() && num(m.amount) !== null).map((m) => ({ name: m.name.trim(), amount: num(m.amount) }));
  if (monthly.length) out.monthly = monthly;
  return out;
}

function Field({ label, hint, value, onChange, unit }) {
  return (
    <label className="cost">
      <span className="cost-label">{label}</span>
      <span className="cost-in">
        <input type="text" inputMode="decimal" value={value ?? ""} placeholder="fill in" onChange={(e) => onChange(e.target.value)} />
        <i>{unit}</i>
      </span>
      {hint ? <small className="muted">{hint}</small> : null}
    </label>
  );
}

function Days({ days, p, fmt }) {
  const max = Math.max(0, ...days.map((d) => d.profit));
  const min = Math.min(0, ...days.map((d) => d.profit));
  const span = max - min || 1;
  const H = 240;
  const zero = (max / span) * H;
  const w = 100 / days.length;
  return (
    <figure className="bars profit-days" aria-label="Profit per day">
      <div className="bars-plot">
      <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" role="img">
        {days.map((d, i) => {
          const h = Math.max((Math.abs(d.profit) / span) * H, 0.8);
          return (
            <rect key={d.date} x={i * w + w * 0.15} y={d.profit >= 0 ? zero - h : zero} width={w * 0.7} height={h} className={`bar ${d.profit >= 0 ? "up" : "down"}${d.date < p.from ? " off" : ""}`} />
          );
        })}
        <line x1="0" x2="100" y1={zero} y2={zero} className="zero" vectorEffect="non-scaling-stroke" />
      </svg>
      <Tips items={days.map((d) => ({ date: d.date, value: fmt.format(d.profit), sub: `${d.orders} ${d.orders === 1 ? "order" : "orders"}` }))} />
      </div>
      <figcaption><span>{short(days[0].date)}</span><span>{short(days[days.length - 1].date)}</span></figcaption>
    </figure>
  );
}

// `data` is the whole file (for the list of products), `days` the days the owner picked, `before` the same number of days before that.
export function ProfitBoard({ data, p, days, before, chart, saved }) {
  const cur = data.currency || "EUR";
  const c2 = cents(cur);
  const c0 = whole(cur);
  const [costs, setCosts] = useState(saved);
  const [copied, setCopied] = useState(false);
  const savedJson = JSON.stringify(tidy(saved));

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem(DRAFT) || "null");
      if (d) setCosts(d);
    } catch {}
  }, []);

  const clean = tidy(costs);
  const changed = JSON.stringify(clean) !== savedJson;
  const edit = (next) => {
    setCosts(next);
    setCopied(false);
    try {
      localStorage.setItem(DRAFT, JSON.stringify(next));
    } catch {}
  };
  useEffect(() => {
    // Claude saved it: the draft has done its job.
    if (!changed) try { localStorage.removeItem(DRAFT); } catch {}
  }, [changed]);

  const set = (k) => (v) => edit({ ...costs, [k]: v });
  const r = useMemo(() => profit({ ...data, days }, costs), [data, days, costs]);
  const prev = useMemo(() => (before ? profit({ ...data, days: before }, costs).total : null), [data, before, costs]);
  const bars = useMemo(() => profit({ ...data, days: chart }, costs).days, [data, chart, costs]);
  const t = r.total;
  const units = useMemo(() => {
    const m = {};
    for (const d of data.days || []) for (const [id, q] of Object.entries(d.items || {})) m[id] = (m[id] || 0) + q;
    return m;
  }, [data]);
  const products = useMemo(() => {
    const known = new Map((data.products || []).map((p) => [String(p.id), p]));
    for (const id of Object.keys(units)) if (!known.has(id)) known.set(id, { id, title: "A product that is no longer in the shop", price: null, shopifyCost: null });
    return [...known.values()].filter((p) => units[p.id]).sort((a, b) => units[b.id] - units[a.id]);
  }, [data, units]);

  const rate = num(costs.vat?.rate);
  const recorded = days.reduce((a, d) => a + (d.vat || 0), 0);
  const monthly = costs.monthly || [];
  const diff = prev && prev.profit > 0 ? Math.round(((t.profit - prev.profit) / prev.profit) * 100) : null;
  const span = t.days === 1 ? p.label : `${t.days} days`;
  const these = t.days === 1 ? "on this day" : `in these ${t.days} days`;
  const ready = !r.missing.length;
  const rows = [
    ["Sales", t.sales, "what buyers paid, VAT and shipping included"],
    ["VAT", -t.vat],
    ["Products", -t.goods],
    ["Shipping and packaging", -t.shipping],
    ["Payment fees", -t.fees],
    ["Ads", -t.ads],
    ["Fixed costs", -t.fixed],
  ].filter(([k, v]) => k === "Sales" || v || k === "Products" || k === "Ads");

  async function copy() {
    const msg = `Use the hq-numbers skill: save these costs in data/costs.json of my HQ exactly as they are, then push.\n\n${JSON.stringify(clean)}`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopied(true);
    } catch {
      window.prompt("Copy this message and paste it to Claude:", msg);
    }
  }

  return (
    <>
      {!ready ? (
        <section className="panel notyet">
          <b>This is not your real profit yet.</b>
          <p>Still missing: {r.missing.map((m) => m.label).join(", ")}. Fill it in under “What things cost you” and watch the numbers change.</p>
        </section>
      ) : null}

      <div className="stats">
        <div className="stat"><span className="eyebrow">{ready ? "Profit" : "Left so far"}</span><span className={`statn${t.profit < 0 ? " bad-text" : ""}`}>{c0.format(t.profit)}</span><span className="statsub">{diff !== null ? <><span className={`delta ${diff >= 0 ? "good" : "bad"}`}>{diff >= 0 ? "▲" : "▼"} {Math.abs(diff)}%</span><span className="muted"> vs {p.prev.label}</span></> : <span className="muted">{t.orders} {t.orders === 1 ? "order" : "orders"}</span>}</span></div>
        <div className="stat"><span className="eyebrow">Margin</span><span className={`statn${t.margin < 0 ? " bad-text" : ""}`}>{pct(t.margin)}</span><span className="statsub muted">of sales without VAT</span></div>
        <div className="stat"><span className="eyebrow">{ready ? "Profit" : "Left so far"} per order</span><span className="statn">{t.perOrder === null ? "n/a" : c2.format(t.perOrder)}</span><span className="statsub muted">after ads and fixed costs</span></div>
        <div className="stat"><span className="eyebrow">Most you can pay in ads</span><span className="statn">{!ready || t.maxAdsPerOrder === null ? "?" : c2.format(t.maxAdsPerOrder)}</span><span className="statsub muted">{ready ? "per order, before you lose money." : "Fill in your costs to see it."} You pay {t.adsPerOrder === null ? "n/a" : c2.format(t.adsPerOrder)} now</span></div>
      </div>

      <div className="cols">
        <section className="panel">
          <div className="panel-head"><h2>{ready ? "Profit" : "Left so far"} per day</h2></div>
          {bars.length ? <Days days={bars} p={p} fmt={c0} /> : null}
        </section>
        <section className="panel">
          <div className="panel-head"><h2>Where the money goes</h2></div>
          <table className="money">
            <thead><tr><th /><th className="num">{span}</th><th className="num">Average order</th></tr></thead>
            <tbody>
              {rows.map(([label, v, sub]) => (
                <tr key={label}><td>{label}{sub ? <small className="muted">{sub}</small> : null}</td><td className="num">{c0.format(v)}</td><td className="num">{t.orders ? c2.format(v / t.orders) : "n/a"}</td></tr>
              ))}
              <tr className="total"><td>{ready ? "Profit" : "Left over so far"}</td><td className="num">{c0.format(t.profit)}</td><td className="num">{t.perOrder === null ? "n/a" : c2.format(t.perOrder)}</td></tr>
            </tbody>
          </table>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head"><h2>What things cost you</h2><span className="muted small">all without VAT</span></div>

        <h3 className="cost-h">VAT</h3>
        <div className="vat">
          <label className={costs.vat?.mode === "rate" ? "pick on" : "pick"}>
            <input type="radio" name="vat" checked={costs.vat?.mode === "rate"} onChange={() => edit({ ...costs, vat: { mode: "rate", rate: costs.vat?.rate ?? "" } })} />
            <span><b>Take VAT off every order</b><small className="muted">The safe choice when your prices include VAT.</small></span>
          </label>
          <label className={costs.vat?.mode === "shopify" ? "pick on" : "pick"}>
            <input type="radio" name="vat" checked={costs.vat?.mode === "shopify"} onChange={() => edit({ ...costs, vat: { mode: "shopify" } })} />
            <span><b>Use the VAT Shopify recorded</b><small className="muted">{c0.format(recorded)} {these}. Only when your tax settings in Shopify are right for every country.</small></span>
          </label>
          {costs.vat?.mode === "rate" ? <Field label="VAT rate" unit="%" value={costs.vat.rate} onChange={(v) => edit({ ...costs, vat: { mode: "rate", rate: v } })} hint={rate !== null ? `${c0.format(t.vat)} ${these}. Shopify recorded ${c0.format(recorded)}.` : "For example 21"} /> : null}
        </div>

        <h3 className="cost-h">Per order</h3>
        <div className="costs">
          <Field label="Shipping" unit={cur} value={costs.shippingPerOrder} onChange={set("shippingPerOrder")} hint="what you pay, on average. 0 for digital products" />
          <Field label="Packaging" unit={cur} value={costs.packagingPerOrder} onChange={set("packagingPerOrder")} hint="box, filler, picking. Empty if it is in shipping" />
          <Field label="Payment fee" unit="%" value={costs.feePercent} onChange={set("feePercent")} hint="Shopify admin, Settings, Payments shows your rate" />
          <Field label="Fixed payment fee" unit={cur} value={costs.feeFixed} onChange={set("feeFixed")} hint="per order, for example 0.25" />
        </div>

        <h3 className="cost-h">Products</h3>
        <p className="small muted">What one unit costs you. Costs you filled in at Shopify (Products, Cost per item) are already here.</p>
        {products.length ? (
          <table className="money products">
            <thead><tr><th>Product</th><th className="num">Sold in {(data.days || []).length} days</th><th className="num">Price</th><th className="num">Costs you</th></tr></thead>
            <tbody>
              {products.map((p) => {
                const own = costs.products?.[p.id];
                const unknown = unitCost(p, costs) === null;
                return (
                  <tr key={p.id} className={unknown ? "unknown" : ""}>
                    <td>{p.title}<small className="muted">{unknown ? "cost missing" : num(own) !== null ? "filled in by you" : "from Shopify"}</small></td>
                    <td className="num">{units[p.id]}</td>
                    <td className="num">{p.price === null || p.price === undefined ? "" : c2.format(p.price)}</td>
                    <td className="num"><input type="text" inputMode="decimal" aria-label={`Cost of ${p.title}`} value={own ?? ""} placeholder={num(p.shopifyCost) === null ? "fill in" : String(p.shopifyCost)} onChange={(e) => edit({ ...costs, products: { ...costs.products, [p.id]: e.target.value } })} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : <p className="muted">No products sold in these days.</p>}

        <h3 className="cost-h">Fixed costs per month</h3>
        <p className="small muted">Optional: apps, tools, storage, salaries, ads outside Meta.</p>
        <div className="monthly">
          {monthly.map((m, i) => (
            <div key={i}>
              <input type="text" value={m.name} placeholder="what is it" aria-label="Name of the fixed cost" onChange={(e) => edit({ ...costs, monthly: monthly.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} />
              <input type="text" inputMode="decimal" value={m.amount ?? ""} placeholder={cur} aria-label="Amount per month" onChange={(e) => edit({ ...costs, monthly: monthly.map((x, k) => (k === i ? { ...x, amount: e.target.value } : x)) })} />
              <button type="button" className="link-btn" onClick={() => edit({ ...costs, monthly: monthly.filter((_, k) => k !== i) })}>remove</button>
            </div>
          ))}
          <button type="button" className="pill-btn" onClick={() => edit({ ...costs, monthly: [...monthly, { name: "", amount: "" }] })}>Add a fixed cost</button>
        </div>

        <div className={`save${changed ? " on" : ""}`}>
          {changed ? (
            <>
              <div><b>{copied ? "Copied. Now paste it to Claude, in your HQ folder." : "Not saved yet"}</b><small>Your HQ has no database: you copy one message, Claude saves it and puts it online. Until then this only shows in this browser.</small></div>
              <span className="save-btns"><button type="button" className="link-btn" onClick={() => { setCosts(saved); try { localStorage.removeItem(DRAFT); } catch {} }}>Undo</button><button type="button" className="pill-btn dark" onClick={copy}>{copied ? "Copy again" : "Copy for Claude"}</button></span>
            </>
          ) : <small className="muted">{savedJson === "{}" ? "Nothing filled in yet." : "Your costs are saved."}</small>}
        </div>
      </section>
    </>
  );
}
