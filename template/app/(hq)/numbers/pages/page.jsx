import { pages, money, pct } from "@/lib/data";
import { PageHead, Empty } from "@/components/ui";
import { Updated } from "@/components/numbers";

export const metadata = { title: "Landing pages" };

export default function LandingPages() {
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
  const items = [...d.items].sort((a, b) => (b.revenue || 0) - (a.revenue || 0));
  return (
    <div className="stack">
      <PageHead title="Landing pages" sub={`${d.window || "Last 30 days"}. Visits and orders from your shop, spend from Meta.`} />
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
