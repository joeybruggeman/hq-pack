import { market } from "@/lib/data";
import { PageHead, Empty } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { NoMarket } from "@/components/numbers";

export const metadata = { title: "Ads that last" };

export default function LongAds() {
  const m = market();
  if (!m) return <NoMarket />;
  const ads = (m.competitors || [])
    .flatMap((c) => (c.ads || []).filter((a) => a.days > 0).map((a) => ({ ...a, brand: c.name })))
    .sort((a, b) => (b.days || 0) - (a.days || 0));
  return (
    <div className="stack">
      <PageHead title="Ads that last" sub="Your competitors' ads that are still running, longest first. Nobody pays for an ad for months unless it sells." />
      {ads.length ? (
        <section className="panel flush">
          <table className="table">
            <thead><tr><th>Running</th><th>Brand</th><th>The ad</th><th>Sends people to</th></tr></thead>
            <tbody>
              {ads.map((a, i) => (
                <tr key={i}>
                  <td className="nowrap"><span className="days">{a.days}</span> days<br /><small className="muted">since {a.started}</small></td>
                  <td className="nowrap"><b>{a.brand}</b></td>
                  <td style={{ minWidth: 240 }}>
                    {a.headline || <span className="muted">No text</span>}
                    {a.snapshot ? <> <a href={a.snapshot} target="_blank" rel="noreferrer" className="more inline">see ad <Icon name="external" size={12} /></a></> : null}
                  </td>
                  <td className="small">{a.landing ? <a href={a.landing} target="_blank" rel="noreferrer">{a.landing.replace(/^https?:\/\/(www\.)?/, "").slice(0, 48)}</a> : <span className="muted">unknown</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <Empty icon="megaphone" title="No ads found">Your Chief of staff found no running ads for these competitors.</Empty>
      )}
    </div>
  );
}
