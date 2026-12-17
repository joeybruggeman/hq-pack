import { listFor, pages, money, pct } from "@/lib/data";
import { period } from "@/lib/period";
import { choice, now } from "@/lib/today";
import { Period } from "@/components/Period";
import { PageHead, Empty } from "@/components/ui";
import { Updated } from "@/components/numbers";

export const metadata = { title: "Landing pages" };

export default async function LandingPages() {
  const d = pages();
  if (!d || !d.items?.length) {
    return (
      <div className="stack">
        <PageHead title="Landing pages" sub="Which pages your ads send people to, and which of them sell." />
        <Empty icon="chart" title="No page numbers yet">
          Tell Claude: “refresh my numbers”. It reads your shop's visits and orders per page through Shopify, and matches them to
          your ads through the links (UTMs). Ads need the links from Creatives, Names and links.
        </Empty>
      </div>
    );
  }
  const cur = d.currency || "EUR";
  // Pages are counted per choice, not per day. Without a list for this choice the page says so and shows its 30 days.
  const t = now();
  const loaded = String(d.updated || t).slice(0, 10);
  const first = d.from || null;
  const filled = first ? Array.from({ length: Math.round((Date.parse(loaded) - Date.parse(first)) / 864e5) + 1 }, (_, i) => ({ date: new Date(Date.parse(first) + i * 864e5).toISOString().slice(0, 10) })) : [];
  const p = period(await choice(), filled, loaded, t);
  const list = p.missing ? { items: d.items, exact: false } : listFor(d.periods, p.key, d.items);
  const label = list.exact ? p.label : (d.window || "Last 30 days").toLowerCase();
  const items = [...list.items].sort((a, b) => (b.revenue || 0) - (a.revenue || 0));
  return (
    <div className="stack">
      <PageHead title="Landing pages" sub="Visits and orders from your shop, spend from Meta.">{d.periods ? <Period p={p} /> : null}</PageHead>
      <p className="period-line">{list.exact || !d.periods ? `${label[0].toUpperCase()}${label.slice(1)}.` : p.missing ? `No page numbers for ${p.label} yet. These are the last 30 days.` : "Pages are counted for the choices up to 30 days. These are the last 30 days."}</p>
      <section className="panel flush">
        <table className="table">
          <thead>
            <tr><th>Page</th><th className="num">Visits</th><th className="num">Orders</th><th className="num">Conversion</th><th className="num">Revenue</th><th className="num">Ad spend</th><th className="num">Cost per order</th><th>Best creatives</th></tr>
          </thead>
          <tbody>
            {items.map((p) => (
              <tr key={p.path}>
                <td><a href={p.url || p.path} target="_blank" rel="noreferrer"><b>{p.name || p.path}</b></a><div className="muted small">{p.path}</div></td>
                <td className="num">{p.sessions ?? "n/a"}</td>
                <td className="num">{p.orders ?? "n/a"}</td>
                <td className="num">{p.sessions ? pct((p.orders || 0) / p.sessions) : "n/a"}</td>
                <td className="num">{p.revenue != null ? money(p.revenue, cur) : "n/a"}</td>
                <td className="num">{p.spend != null ? money(p.spend, cur) : "n/a"}</td>
                <td className="num">{p.spend && p.orders ? money(p.spend / p.orders, cur, 2) : "n/a"}</td>
                <td className="small">{(p.creatives || []).slice(0, 3).map((c) => <a key={c.code} href={`/creatives/${c.code}`} className="tag">{c.code} · {c.orders || 0}</a>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <Updated when={d.updated} sources={d.sources} />
    </div>
  );
}
