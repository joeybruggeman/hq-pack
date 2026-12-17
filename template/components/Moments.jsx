// The moment bank: the seconds in a buyer's day where they need the product, in their own words (data/moments.json, skill hq-moments).
import { PageHead, Empty } from "@/components/ui";

const n = (x, one, many) => `${x} ${x === 1 ? one : many}`;

function Quote({ q, big }) {
  return (
    <figure className={`mq${big ? " big" : ""}`}>
      <blockquote>“{q.text}”</blockquote>
      {q.meaning ? <p className="mq-en">{q.meaning}</p> : null}
      <figcaption>{q.by}</figcaption>
    </figure>
  );
}

export function Moments({ bank, sub }) {
  const list = (bank?.moments || []).filter((m) => m.title && m.quotes?.length);
  if (!list.length) {
    return (
      <div className="stack">
        <PageHead title="Moment bank" sub={sub} />
        <Empty icon="chat" title="No moments yet">Tell Claude: “build my moment bank”. It reads all your reviews.</Empty>
      </div>
    );
  }
  return (
    <div className="stack">
      <PageHead title="Moment bank" sub={sub}>
        <span className="bignum">{list.length}<small> {list.length === 1 ? "moment" : "moments"}</small></span>
      </PageHead>
      <div className="stack moments">
        {list.map((m) => {
          const [first, ...more] = m.quotes;
          return (
            <section key={m.title} className="panel moment">
              <div className="moment-head">
                <h2>{m.title}</h2>
                {m.note ? <p>{m.note}</p> : null}
                {m.count ? <span className="chip t-lilac">{n(m.count, "review", "reviews")}</span> : null}
              </div>
              <div className="moment-body">
                <Quote q={first} big />
                {more.length ? (
                  <details>
                    <summary>{n(more.length, "more quote", "more quotes")}</summary>
                    {more.map((q) => <Quote key={q.text} q={q} />)}
                  </details>
                ) : null}
              </div>
            </section>
          );
        })}
      </div>
      <p className="small muted">{bank.read ? `From ${n(bank.read, "review", "reviews")}${bank.sources ? `: ${bank.sources}` : ""}. ` : ""}One review can tell more than one moment.</p>
    </div>
  );
}
