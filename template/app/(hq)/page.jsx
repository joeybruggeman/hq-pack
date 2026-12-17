import Link from "next/link";
import { brand, needsYou } from "@/lib/hq";
import { numbers, creatives, pages, money } from "@/lib/data";
import { LIBRARY } from "@/lib/nav";
import { PageHead, Empty, NeedsList, Status } from "@/components/ui";
import { Days, Kpis, Notes, Updated } from "@/components/numbers";
import { Period } from "@/components/Period";
import { choice, now } from "@/lib/today";
import { Bars } from "@/components/Bars";
import { Icon } from "@/components/Icon";
import { Notify } from "@/components/Notify";

export const metadata = { title: "Today" };

function hello(name) {
  const h = Number(new Date().toLocaleString("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/Brussels" }));
  const part = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  return name ? `${part}, ${name}` : part;
}

export default async function Today() {
  const b = brand();
  const n = numbers(await choice(), now());
  const lib = creatives();
  const pg = pages();
  const cur = n?.currency || "EUR";
  const top = (lib?.items || []).filter((c) => c.perf?.spend).sort((a, z) => z.perf.spend - a.perf.spend).slice(0, 4);
  const never = (lib?.items || []).filter((c) => c.status === "never").length;
  const bestPage = pg?.items?.length ? [...pg.items].sort((a, z) => (z.orders || 0) - (a.orders || 0))[0] : null;
  const date = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Brussels" });

  return (
    <div className="stack">
      <PageHead eyebrow={date} title={hello(b.owner)} sub={`Your numbers, your creatives and what waits for you at ${b.name}.`}>
        {n ? <Period p={n.p} /> : null}
      </PageHead>
      <Notify />

      {n ? (
        <>
          <Days p={n.p} when={n.updated} />
          <Kpis n={n} />
          <div className="cols wide-left">
            {n.chart.length ? <section className="panel">
              <div className="panel-head"><b>Sales per day</b><Link href="/numbers" className="muted small">Performance <Icon name="arrow" size={12} /></Link></div>
              <Bars days={n.chart} from={n.p.from} to={n.p.to} tip={(d) => ({ value: money(d.sales, cur), sub: `${d.orders} ${d.orders === 1 ? "order" : "orders"}` })} label="Sales per day" />
            </section> : null}
            <Notes notes={n.notes} title="What changed" />
          </div>
          <Updated when={n.updated} sources={null} />
        </>
      ) : (
        <Empty icon="chart" title="No numbers yet">Tell Claude: “connect my shop and my ads”. It uses Claude's official Shopify and Meta connectors, read only.</Empty>
      )}

      <div className="cols">
        <section className="panel">
          <div className="panel-head"><b>Waiting for you</b></div>
          <NeedsList items={needsYou()} />
        </section>
        <section className="panel">
          <div className="panel-head"><b>Creatives</b><Link href="/creatives" className="muted small">Library <Icon name="arrow" size={12} /></Link></div>
          {lib?.items?.length ? (
            <>
              <p className="small muted">{lib.items.length} in the library · {never} never used in an ad{bestPage ? ` · best page: ${bestPage.name || bestPage.path} (${bestPage.orders} orders)` : ""}</p>
              <div className="minigrid">
                {top.map((c) => (
                  <Link key={c.code} href={`/creatives/${c.code}`} className="mini">
                    {c.thumb ? <img src={c.thumb} alt={c.code} /> : <span className="noimg"><Icon name="image" /></span>}
                    <span><b>{c.code}</b> {money(c.perf.spend, cur)}</span>
                    <Status status={c.status} />
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <Empty icon="image" title="No creatives yet">Tell Claude: “set up my creative library”.</Empty>
          )}
        </section>
      </div>

      <section className="panel tint-band">
        <div>
          <b>Need ideas that already work?</b>
          <p className="small">Proven ads and landing pages from established brands, and every skill you can install, in the AI with Joey library.</p>
        </div>
        <a className="pill-btn dark" href={LIBRARY} target="_blank" rel="noreferrer">Open the library <Icon name="external" size={13} /></a>
      </section>
      <Notify place="foot" />
    </div>
  );
}
