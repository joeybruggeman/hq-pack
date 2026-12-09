import { numbers, money } from "@/lib/data";
import { PageHead, Empty } from "@/components/ui";
import { Kpis, Notes, Updated } from "@/components/numbers";
import { Bars } from "@/components/Bars";

export const metadata = { title: "Numbers" };

export default function Numbers() {
  const n = numbers();
  if (!n) {
    return (
      <div className="stack">
        <PageHead title="Numbers" sub="Your sales and ads, in one place." />
        <Empty icon="sun" title="Not connected yet">Ask your Chief of staff: connect my shop. It takes a few minutes and only reads.</Empty>
      </div>
    );
  }
  const days = n.shop?.days || [];
  const c = n.shop?.customers28d;
  const cur = n.currency || "EUR";
  const total = days.reduce((a, d) => a + d.sales, 0);
  const orders = days.reduce((a, d) => a + d.orders, 0);
  return (
    <div className="stack">
      <PageHead title="Your shop" sub={`Sales and orders, straight from ${n.sources?.shop ? "your shop" : "your data"}.`} />
      <Kpis n={n} />
      <div className="cols wide-left">
        <section className="panel">
          <div className="panel-head"><h2>Sales per day</h2><span className="muted small">{money(total, cur)} · {orders} orders in {days.length} days</span></div>
          <Bars days={days} label="Sales per day" height={140} />
          {n.shop?.note ? <p className="hint" style={{ marginTop: 10 }}>{n.shop.note}</p> : null}
        </section>
        <div className="stack">
          {c ? (
            <section className="panel">
              <div className="panel-head"><h2>New or returning</h2><span className="muted small">last 28 days</span></div>
              <div className="split">
                <div style={{ flex: c.new }} className="split-a" />
                <div style={{ flex: c.returning }} className="split-b" />
              </div>
              <p className="small" style={{ margin: "10px 0 0" }}><b>{c.new}</b> orders from new buyers, <b>{c.returning}</b> from returning ({Math.round((c.returning / (c.new + c.returning)) * 100)}%).</p>
            </section>
          ) : null}
          <Notes notes={n.notes} title="What your Chief of staff sees" />
        </div>
      </div>
      <Updated when={n.updated} sources={n.sources?.shop} />
    </div>
  );
}
