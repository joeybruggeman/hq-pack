import { adsIn, listFor, numbers, money } from "@/lib/data";
import { inside, nice, shift } from "@/lib/period";
import { choice, now } from "@/lib/today";
import { PageHead, Empty } from "@/components/ui";
import { adTiles, Days, Tiles, Updated } from "@/components/numbers";
import { Period } from "@/components/Period";

export const metadata = { title: "Ads" };

// Up to two weeks: a row per day. Longer: a row per week, counted back from the last day.
function rowsOf(p, weekly) {
  const rows = [];
  if (!weekly) for (let d = p.to; d >= p.from; d = shift(d, -1)) rows.push({ from: d, to: d });
  else for (let to = p.to; to >= p.from; to = shift(to, -7)) rows.push({ from: shift(to, -6) < p.from ? p.from : shift(to, -6), to });
  return rows;
}

export default async function Ads() {
  const n = numbers(await choice(), now());
  if (!n?.hasAds) {
    return (
      <div className="stack">
        <PageHead title="Ads" sub="What your ads cost and bring in." />
        <Empty icon="megaphone" title="Ads not connected">Tell Claude: connect my Meta ads. It uses Claude's official Meta connector and only reads.</Empty>
      </div>
    );
  }
  const cur = n.currency || "EUR";
  const { p, kpi: k } = n;
  const weekly = p.n > 14 || !n.ads.days?.length;
  const rows = p.missing ? [] : rowsOf(p, weekly).map((r) => ({ ...r, a: adsIn(n.ads, r), o: inside(n.days, r).reduce((t, d) => t + d.orders, 0) })).filter((r) => r.a);
  const top = listFor(n.ads.top, p.key, n.ads.topAds?.items);
  const topLabel = top.exact ? p.label : n.ads.top ? "last 30 days" : n.ads.topAds?.window;
  const tiles = [
    ...adTiles(n),
    { label: "Shop orders", value: String(k.orders), sub: "from your shop, all channels" },
    { label: "Meta purchases", value: k.purchases == null ? "n/a" : String(k.purchases), sub: k.value != null ? `${money(k.value, cur)}, what Meta counts` : "what Meta counts" },
  ];
  return (
    <div className="stack">
      <PageHead title="Ads" sub={`Your ${n.ads.account ? `${n.ads.account} ` : ""}ad account. Cost per order uses the orders in your shop, not what Meta counts.`}><Period p={p} /></PageHead>
      <Days p={p} when={n.updated} />
      {p.missing ? null : <Tiles tiles={tiles} versus={p.prev?.label} />}
      {rows.length ? (
        <section className="panel flush">
          <table className="table">
            <thead><tr><th>{weekly ? "Week" : "Day"}</th><th>Spend</th><th>Shop orders</th><th>Cost per order</th><th>Meta purchases</th><th>Meta value</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.from}>
                  <td className="nowrap">{r.from === r.to ? nice(r.from) : `${nice(r.from)} to ${nice(r.to)}`}</td>
                  <td><b>{money(r.a.spend, cur)}</b></td>
                  <td>{r.o}</td>
                  <td><b>{r.o ? money(r.a.spend / r.o, cur, 2) : "n/a"}</b></td>
                  <td className="muted">{r.a.purchases}</td>
                  <td className="muted">{money(r.a.value, cur)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}
      {top.items.length ? (
        <section className="panel flush">
          <div className="panel-head pad"><h2>Where the money went</h2><span className="muted small">{topLabel}</span></div>
          <table className="table">
            <thead><tr><th>Ad</th><th>Spend</th><th>Meta purchases</th><th>Per purchase</th></tr></thead>
            <tbody>
              {top.items.map((a, i) => (
                <tr key={i}>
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
