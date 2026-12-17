import { numbers, money } from "@/lib/data";
import { PageHead, Empty } from "@/components/ui";
import { Days, Funnel, Kpis, Notes, ShopKpis, Updated } from "@/components/numbers";
import { Period } from "@/components/Period";
import { choice, now } from "@/lib/today";
import { Bars } from "@/components/Bars";

export const metadata = { title: "Performance" };

export default async function Performance() {
  const n = numbers(await choice(), now());
  if (!n) {
    return (
      <div className="stack">
        <PageHead title="Performance" sub="Your sales and ads, in one place." />
        <Empty icon="sun" title="Not connected yet">Tell Claude: connect my shop. It takes a few minutes and only reads.</Empty>
      </div>
    );
  }
  const { p, days, buyers: c } = n;
  const cur = n.currency || "EUR";
  const total = days.reduce((a, d) => a + d.sales, 0);
  const orders = days.reduce((a, d) => a + d.orders, 0);
  const salesPanel = days.length ? (
    <section className="panel">
      <div className="panel-head"><h2>Sales per day</h2><span className="muted small">{money(total, cur)} · {orders} {orders === 1 ? "order" : "orders"}, {p.label}</span></div>
      <Bars days={n.chart} from={p.from} to={p.to} tip={(d) => ({ value: money(d.sales, cur), sub: `${d.orders} ${d.orders === 1 ? "order" : "orders"}` })} label="Sales per day" height={140} />
      {n.shop?.note ? <p className="hint" style={{ marginTop: 10 }}>{n.shop.note}</p> : null}
    </section>
  ) : null;
  const buyersPanel = c ? (
    <section className="panel">
      <div className="panel-head"><h2>New or returning</h2><span className="muted small">{c.label}</span></div>
      <div className="split">
        <div style={{ flex: c.new }} className="split-a" />
        <div style={{ flex: c.returning }} className="split-b" />
      </div>
      <p className="small" style={{ margin: "10px 0 0" }}><b>{c.new}</b> orders from new buyers, <b>{c.returning}</b> from returning ({Math.round((c.returning / (c.new + c.returning)) * 100)}%).</p>
    </section>
  ) : null;
  return (
    <div className="stack">
      <PageHead title="Your shop" sub={`Sales and orders, straight from ${n.sources?.shop ? "your shop" : "your data"}.`}><Period p={p} /></PageHead>
      <Days p={p} when={n.updated} />
      {n.hasVisits ? (
        <>
          <ShopKpis n={n} />
          <div className="cols even">
            {salesPanel}
            {days.length && n.kpi.conv != null ? (
              <section className="panel">
                <div className="panel-head"><h2>Conversion rate per day</h2><span className="muted small">{n.kpi.conv.toFixed(1)}%, {p.label}</span></div>
                <Bars days={n.chart} from={p.from} to={p.to} valueKey="conv" tip={(d) => (d.sessions == null ? { value: "n/a" } : { value: `${d.conv.toFixed(1)}%`, sub: `${d.checkouts} of ${d.sessions} visits` })} label="Conversion rate per day" height={140} />
                <p className="hint" style={{ marginTop: 10 }}>Visits that ended in an order, only in your webshop. One quiet day says little, look at a few weeks.</p>
              </section>
            ) : null}
          </div>
          <div className="cols even">
            {n.funnel ? <Funnel steps={n.funnel} label={p.label} versus={p.prev?.label} /> : buyersPanel}
            <div className="stack">
              {n.funnel ? buyersPanel : null}
              <Notes notes={n.notes} title="What Claude sees" />
            </div>
          </div>
        </>
      ) : (
        <>
          <Kpis n={n} />
          <div className="cols wide-left">
            {salesPanel}
            <div className="stack">
              {buyersPanel}
              <Notes notes={n.notes} title="What Claude sees" />
            </div>
          </div>
        </>
      )}
      <Updated when={n.updated} sources={n.sources?.shop} />
    </div>
  );
}
