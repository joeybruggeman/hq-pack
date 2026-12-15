import Link from "next/link";
import { notFound } from "next/navigation";
import { creative, creatives, conventions, adName, adUrl, money, pct } from "@/lib/data";
import { fmtDate } from "@/lib/hq";
import { PageHead, Status, Chip, Empty } from "@/components/ui";
import { Copy } from "@/components/Copy";
import { Icon } from "@/components/Icon";

export async function generateMetadata({ params }) {
  const { code } = await params;
  return { title: code };
}

export default async function CreativePage({ params }) {
  const { code } = await params;
  const c = creative(code);
  if (!c) notFound();
  const conv = conventions();
  const cur = creatives()?.currency || "EUR";
  const p = c.perf || {};
  // Pages this creative fits: same product first, its own angle first.
  const fits = [...conv.pages].sort((a, b) => (b.product === c.product) - (a.product === c.product) || (b.angle === c.angle) - (a.angle === c.angle)).slice(0, 4);

  return (
    <div className="stack">
      <Link href="/creatives" className="back"><Icon name="arrow" size={14} /> all creatives</Link>
      <PageHead eyebrow={c.code} title={c.title || c.file} sub={c.hookLine ? `“${c.hookLine}”` : ""}>
        <Status status={c.status} />
      </PageHead>

      <div className="detail">
        <div className="detail-media">
          {c.thumb ? <img src={c.thumb} alt={c.title || c.code} /> : <div className="noimg"><Icon name="image" size={32} /></div>}
          {c.drive ? (
            <a className="pill-btn" href={c.drive} target="_blank" rel="noreferrer"><Icon name="drive" size={15} /> Open in Google Drive</a>
          ) : null}
        </div>

        <div className="detail-info">
          <section className="panel">
            <div className="panel-head"><b>Tags</b></div>
            <dl className="facts">
              {[
                ["Product", c.product], ["Angle", c.angle], ["Format", c.format], ["Hook", c.hook],
                ["Length", c.type === "video" && c.seconds ? `${Math.round(c.seconds)} s` : c.type], ["Shape", c.aspect],
                ["Creator", c.creator], ["Added", fmtDate(c.added)], ["File", c.file],
              ].filter(([, v]) => v).map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
            {c.onScreen ? <p className="small"><b>On screen:</b> {c.onScreen}</p> : null}
          </section>

          <section className="panel">
            <div className="panel-head"><b>How it ran</b><span className="muted small">{p.window || ""}</span></div>
            {c.ads.length ? (
              <>
                <div className="stats four">
                  <div className="stat"><b>{p.spend != null ? money(p.spend, cur) : "n/a"}</b><span>spend</span></div>
                  <div className="stat"><b>{p.purchases ?? "n/a"}</b><span>purchases (Meta)</span></div>
                  <div className="stat"><b>{p.ctr != null ? pct(p.ctr, 2) : "n/a"}</b><span>link CTR</span></div>
                  <div className="stat"><b>{p.sessions ?? "n/a"}</b><span>shop visits</span></div>
                </div>
                <ul className="adlist">
                  {c.ads.map((a, i) => (
                    <li key={a.id || `${a.name}-${i}`}>
                      <span className={`dot ${/active/i.test(a.status || "") ? "on" : ""}`} />
                      <code>{a.name}</code>
                      {a.url ? <a href={a.url} target="_blank" rel="noreferrer" className="muted small">page <Icon name="external" size={12} /></a> : null}
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="muted">Not in an ad yet. Use the name and link below when you launch it.</p>
            )}
          </section>

          <section className="panel">
            <div className="panel-head"><b>Name and link for a new ad</b><Link href="/creatives/naming" className="muted small">the rules</Link></div>
            {fits.length ? (
              <div className="stack-sm">
                {fits.map((pg) => {
                  const name = adName(conv, { product: c.product, angle: c.angle, page: pg.key, code: c.code });
                  const url = adUrl(conv, { url: pg.url, product: c.product, angle: c.angle, code: c.code });
                  return (
                    <div key={pg.key} className="nameblock">
                      <p className="small"><Chip tint="blue">{pg.key}</Chip> {pg.name || pg.url}</p>
                      <Copy label="Ad name" value={name} />
                      {url ? <Copy label="Website URL" value={url} wide /> : null}
                    </div>
                  );
                })}
              </div>
            ) : (
              <Empty icon="link" title="No pages yet">Tell Claude which pages your ads go to, and the ad names and links show up here.</Empty>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
