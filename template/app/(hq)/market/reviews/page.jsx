import { market } from "@/lib/data";
import { PageHead, Empty } from "@/components/ui";
import { NoMarket } from "@/components/numbers";

export const metadata = { title: "Their reviews" };

export default function Reviews() {
  const m = market();
  if (!m) return <NoMarket />;
  const list = m.reviews || [];
  return (
    <div className="stack">
      <PageHead title="Their reviews" sub="What your competitors' buyers love and complain about, in their own words. Their complaints are your openings." />
      {list.length ? (
        list.map((r) => (
          <section key={r.brand} className="panel">
            <div className="panel-head"><h2>{r.brand}</h2><span className="muted small">{r.source}</span></div>
            <div className="cols even">
              <div>
                <p className="eyebrow good-text">They love</p>
                <ul className="quotes">{(r.praise || []).map((q) => <li key={q.theme}><b>{q.theme}</b>{q.quote ? <q>{q.quote}</q> : null}</li>)}</ul>
              </div>
              <div>
                <p className="eyebrow bad-text">They complain</p>
                <ul className="quotes">{(r.complaints || []).map((q) => <li key={q.theme}><b>{q.theme}</b>{q.quote ? <q>{q.quote}</q> : null}</li>)}</ul>
              </div>
            </div>
          </section>
        ))
      ) : (
        <Empty icon="chat" title="No reviews yet">Your Chief of staff adds these with the market research.</Empty>
      )}
    </div>
  );
}
