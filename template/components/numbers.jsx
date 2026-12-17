// The owner's own numbers: KPI tiles, notes from Claude, and where they came from.
import Link from "next/link";
import { money, change } from "@/lib/data";
import { nice } from "@/lib/period";
import { Icon } from "@/components/Icon";
import { PageHead, Empty } from "@/components/ui";

function Delta({ pct, goodWhenUp = true }) {
  if (pct == null) return null;
  const up = pct >= 0;
  const good = up === goodWhenUp;
  return <span className={`delta ${good ? "good" : "bad"}`}>{up ? "▲" : "▼"} {Math.abs(pct)}%</span>;
}

/** The line under the filter: which days these are, or why there is nothing. */
export function Days({ p, when }) {
  if (p.missing) {
    return <div className="empty"><Icon name="calendar" size={22} /><div><b>No numbers for {p.label} yet</b><p>Tell Claude: “refresh my numbers”. It takes a minute.{p.last ? ` The last full day in here is ${nice(p.last)}.` : ""}</p></div></div>;
  }
  const t = String(when || "").slice(11, 16);
  if (p.partial) return <p className="period-line">{nice(p.from)}{t ? `, until ${t}` : ""}. The day is not over yet.</p>;
  return <p className="period-line">{p.n === 1 ? nice(p.from) : `${nice(p.from)} to ${nice(p.to)}`}{p.prev ? `, compared with ${p.prev.from === p.prev.to ? nice(p.prev.from) : `${nice(p.prev.from)} to ${nice(p.prev.to)}`}` : ""}</p>;
}

export function Tiles({ tiles, versus, className = "stats" }) {
  return (
    <div className={className}>
      {tiles.map((t) => {
        const inner = (
          <>
            <span className="eyebrow">{t.label}</span>
            <span className={`statn${t.bad ? " bad-text" : ""}`}>{t.value}</span>
            <span className="statsub">
              <Delta pct={t.d} goodWhenUp={t.up !== false} />
              {t.d != null ? <span className="muted"> vs {versus}</span> : null}
              {t.sub ? <span className="muted">{t.d != null ? " · " : ""}{t.sub}</span> : null}
            </span>
          </>
        );
        return t.href ? <Link key={t.label} href={t.href} className="stat">{inner}</Link> : <div key={t.label} className="stat">{inner}</div>;
      })}
    </div>
  );
}

export function Kpis({ n, extra = [], className }) {
  const k = n.kpi;
  const cur = n.currency || "EUR";
  if (n.p.missing) return null;
  const tiles = [
    { label: "Sales", value: money(k.sales, cur), d: change(k.sales, k.salesPrev), href: "/numbers" },
    { label: "Orders", value: k.orders.toLocaleString("en-GB"), d: change(k.orders, k.ordersPrev), sub: k.aov ? `${money(k.aov, cur, 2)} per order` : "", href: "/numbers" },
  ];
  if (n.hasAds) tiles.push(...adTiles(n, "/numbers/ads"));
  else if (k.returning != null) tiles.push({ label: "Returning buyers", value: `${Math.round(k.returning * 100)}%`, sub: `of orders, ${n.buyers.label}`, href: "/numbers" });
  // The extra tiles go after sales and orders, so the shop numbers stay together.
  tiles.splice(2, 0, ...extra);
  return <Tiles tiles={tiles} versus={n.p.prev?.label} className={className} />;
}

/** Performance, Shop: the numbers of Today, plus how many visits it took. */
export function ShopKpis({ n }) {
  const k = n.kpi;
  const none = "refresh your numbers to see it";
  return <Kpis n={n} className="stats three" extra={[
    { label: "Conversion rate", value: k.conv == null ? "n/a" : `${k.conv.toFixed(1)}%`, d: change(k.conv, k.convPrev), sub: k.conv == null ? (k.visits === 0 ? "no visits" : none) : `${k.checkouts.toLocaleString("en-GB")} of ${k.visits.toLocaleString("en-GB")} visits` },
    { label: "Visits", value: k.visits == null ? "n/a" : k.visits.toLocaleString("en-GB"), d: change(k.visits, k.visitsPrev), sub: k.visits == null ? none : "to your webshop" },
  ]} />;
}

/** From visit to order, as Shopify counts the steps. */
export function Funnel({ steps, label, versus }) {
  if (!steps) return null;
  const skip = steps[1].count < steps[2].count;
  return (
    <section className="panel">
      <div className="panel-head"><h2>From visit to order</h2><span className="muted small">{label}</span></div>
      <ol className="funnel">
        {steps.map((s) => (
          <li key={s.label}>
            <div className="funnel-row">
              <span>{s.label}</span>
              <span className="funnel-n"><b>{s.rate.toFixed(s.rate === 100 ? 0 : 1)}%</b><span className="muted">{s.count.toLocaleString("en-GB")}</span><span className="funnel-d"><Delta pct={s.d} /></span></span>
            </div>
            <div className="funnel-bar"><i style={{ width: `${Math.min(100, s.rate)}%` }} /></div>
          </li>
        ))}
      </ol>
      <p className="hint" style={{ marginTop: 12 }}>Share of all visits to your webshop{versus ? `, the arrows compare with ${versus.startsWith("the ") ? "" : "the "}${versus}` : ""}.{skip ? " Some buyers go straight to the checkout without the cart, so the cart can be the lower one." : ""}</p>
    </section>
  );
}

export function adTiles(n, href) {
  const k = n.kpi;
  const cur = n.currency || "EUR";
  return [
    { label: "Ad spend", value: k.spend == null ? "n/a" : money(k.spend, cur), d: change(k.spend, k.spendPrev), up: false, sub: k.spend == null ? "refresh your numbers to see it per day" : "", href },
    { label: "Cost per order", value: k.cpo == null ? "n/a" : money(k.cpo, cur, 2), d: change(k.cpo, k.cpoPrev), up: false, sub: "ad spend ÷ shop orders", href },
  ];
}

export function Notes({ notes, title = "What changed", more }) {
  if (!notes?.length) return null;
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>{title}</h2>
        {more ? <Link href={more.href} className="more">{more.label} <Icon name="arrow" size={14} /></Link> : null}
      </div>
      <ul className="notes">
        {notes.map((x, i) => (
          <li key={i}>
            <span>{x.text}</span>
            {x.source ? <small>{x.source}</small> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Updated({ when, sources }) {
  if (!when) return null;
  const d = new Date(when);
  const label = Number.isNaN(d.getTime()) ? when : d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return <p className="updated">Updated {label}{sources ? ` · ${sources}` : ""}. Claude refreshes this every day.</p>;
}
