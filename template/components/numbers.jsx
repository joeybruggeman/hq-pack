// The owner's own numbers: KPI tiles, notes from Claude, and where they came from.
import Link from "next/link";
import { money, change } from "@/lib/data";
import { Icon } from "@/components/Icon";
import { PageHead, Empty } from "@/components/ui";

function Delta({ pct, goodWhenUp = true }) {
  if (pct == null) return null;
  const up = pct >= 0;
  const good = up === goodWhenUp;
  return <span className={`delta ${good ? "good" : "bad"}`}>{up ? "▲" : "▼"} {Math.abs(pct)}%</span>;
}

export function Kpis({ n }) {
  const k = n.kpi;
  const cur = n.currency || "EUR";
  const tiles = [
    { label: "Sales, last 7 days", value: money(k.sales, cur), d: change(k.sales, k.salesPrev), href: "/numbers" },
    { label: "Orders", value: String(k.orders), d: change(k.orders, k.ordersPrev), sub: k.aov ? `${money(k.aov, cur, 2)} per order` : "", href: "/numbers" },
  ];
  if (n.hasAds) {
    tiles.push({ label: "Ad spend", value: money(k.spend, cur), d: change(k.spend, k.spendPrev), up: false, href: "/numbers/ads" });
    tiles.push({ label: "Cost per order", value: money(k.cpo, cur, 2), d: change(k.cpo, k.cpoPrev), up: false, sub: "ad spend ÷ shop orders", href: "/numbers/ads" });
  } else if (k.returning != null) {
    tiles.push({ label: "Returning buyers", value: `${Math.round(k.returning * 100)}%`, sub: "of orders, last 28 days", href: "/numbers" });
  }
  return (
    <div className="stats">
      {tiles.map((t) => (
        <Link key={t.label} href={t.href} className="stat">
          <span className="eyebrow">{t.label}</span>
          <span className="statn">{t.value}</span>
          <span className="statsub">
            <Delta pct={t.d} goodWhenUp={t.up !== false} />
            {t.d != null ? <span className="muted"> vs week before</span> : null}
            {t.sub ? <span className="muted">{t.d != null ? " · " : ""}{t.sub}</span> : null}
          </span>
        </Link>
      ))}
    </div>
  );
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
  return <p className="updated">Updated {label}{sources ? ` · ${sources}` : ""}. Your Chief of staff refreshes this every day.</p>;
}

export function NoMarket() {
  return (
    <div className="stack">
      <PageHead title="Market" sub="What is proven in your market: competitors, the ads they keep running, their pages and their reviews." />
      <Empty icon="search" title="Not researched yet">Ask your Chief of staff: research my market. It uses the Meta Ad Library and public pages, about 20 minutes.</Empty>
    </div>
  );
}

