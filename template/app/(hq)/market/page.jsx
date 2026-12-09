import { market } from "@/lib/data";
import { PageHead } from "@/components/ui";
import { NoMarket } from "@/components/numbers";
import { Notes, Updated } from "@/components/numbers";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Market" };

export default function Market() {
  const m = market();
  if (!m) return <NoMarket />;
  const comps = m.competitors || [];
  return (
    <div className="stack">
      <PageHead title="Your market" sub="Who sells to your buyers, and what they keep paying to show them. An ad that runs for months makes money, so it is the best proof there is." />
      <Notes notes={m.takeaways} title="What this means for you" />
      <div className="comps">
        {comps.map((c) => {
          const longest = Math.max(0, ...(c.ads || []).map((a) => a.days || 0));
          return (
            <article key={c.slug || c.name} className="comp">
              {c.image ? (
                <a href={c.website} target="_blank" rel="noreferrer" className="comp-img"><img src={c.image} alt={`${c.name} page`} loading="lazy" /></a>
              ) : null}
              <div className="comp-body">
                <div className="comp-top">
                  <b>{c.name}</b>
                  {c.website ? <a href={c.website} target="_blank" rel="noreferrer" className="more">site <Icon name="external" size={13} /></a> : null}
                </div>
                {c.what ? <p className="muted small">{c.what}</p> : null}
                <div className="comp-stats">
                  <span><b>{c.activeAds || "?"}</b> live ads</span>
                  <span><b>{longest || "?"}</b> days, longest</span>
                </div>
                {c.why ? <p className="small">{c.why}</p> : null}
                {c.pagePattern?.length ? (
                  <ul className="mini">
                    {c.pagePattern.map((p) => <li key={p}>{p}</li>)}
                  </ul>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
      <Updated when={m.updated} sources={m.sources} />
    </div>
  );
}
