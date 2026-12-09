import { numbers, money } from "@/lib/data";
import { PageHead, Empty } from "@/components/ui";
import { Updated } from "@/components/numbers";

export const metadata = { title: "Ads" };

export default function Ads() {
  const n = numbers();
  if (!n?.hasAds) {
    return (
      <div className="stack">
        <PageHead title="Ads" sub="What your ads cost and bring in." />
        <Empty icon="megaphone" title="Ads not connected">Ask your Chief of staff: connect my Meta ads. It uses Claude's official Meta connector and only reads.</Empty>
      </div>
    );
  }
  const cur = n.currency || "EUR";
  const shopDays = n.shop?.days || [];
  const ordersIn = (from, to) => shopDays.filter((d) => d.date >= from && d.date <= to).reduce((a, d) => a + d.orders, 0);
  const top = n.ads.topAds;
  return (
    <div className="stack">
      <PageHead title="Ads" sub={`Your ${n.ads.account ? `${n.ads.account} ` : ""}ad account, week by week. Cost per order uses the orders in your shop, not what Meta counts.`} />
      <section className="panel flush">
        <table className="table">
          <thead><tr><th>Week</th><th>Spend</th><th>Shop orders</th><th>Cost per order</th><th>Meta purchases</th><th>Meta value</th></tr></thead>
          <tbody>
            {[...n.ads.weeks].reverse().map((w) => {
              const o = ordersIn(w.from, w.to);
              return (
                <tr key={w.from}>
                  <td className="nowrap">{w.from.slice(5).split("-").reverse().join("/")} to {w.to.slice(5).split("-").reverse().join("/")}</td>
                  <td><b>{money(w.spend, cur)}</b></td>
                  <td>{o || "n/a"}</td>
                  <td><b>{o ? money(w.spend / o, cur, 2) : "n/a"}</b></td>
                  <td className="muted">{w.purchases}</td>
                  <td className="muted">{money(w.value, cur)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      {top?.items?.length ? (
        <section className="panel flush">
          <div className="panel-head pad"><h2>Where the money went</h2><span className="muted small">{top.window}</span></div>
          <table className="table">
            <thead><tr><th>Ad</th><th>Spend</th><th>Meta purchases</th><th>Per purchase</th></tr></thead>
            <tbody>
              {top.items.map((a) => (
                <tr key={a.name}>
                  <td><b>{a.name}</b></td>
                  <td>{money(a.spend, cur)}</td>
                  <td>{a.purchases}</td>
                  <td className={a.purchases && a.spend / a.purchases > 60 ? "bad-text" : ""}>{a.purchases ? money(a.spend / a.purchases, cur, 2) : "none"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
      <Updated when={n.updated} sources={n.sources?.ads} />
    </div>
  );
}
