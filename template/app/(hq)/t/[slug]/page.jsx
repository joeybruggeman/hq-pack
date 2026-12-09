import { notFound } from "next/navigation";
import { hqState } from "@/lib/db";
import { teammate, workFiles, withDecisions, fmtDate } from "@/lib/hq";
import { PageHead, AskForm, QuickAsk, WorkGrid, Empty, Avatar } from "@/components/ui";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = teammate(slug);
  return { title: p ? `${p.name} · ${p.title}` : "Team" };
}

export default async function Person({ params }) {
  const { slug } = await params;
  const p = teammate(slug);
  if (!p || p.role === "chief-of-staff") notFound();
  const state = await hqState();
  const dbOn = state.on && !state.error;
  const work = withDecisions(workFiles(), state).filter((w) => w.who === slug);
  const waiting = work.filter((w) => w.waiting);
  const kept = work.filter((w) => ["kept", "picked"].includes(w.status));

  return (
    <div className="stack">
      <div className="person-head">
        <Avatar name={p.name} size="xl" />
        <PageHead eyebrow={`${p.title}${p.hired ? ` · on the team since ${fmtDate(p.hired)}` : ""}`} title={p.name} sub={p.mission} />
      </div>

      <div className="stats three">
        <div className={`stat${waiting.length ? " hot" : ""}`}><span className="eyebrow">Waits for you</span><span className="statn">{waiting.length}</span></div>
        <div className="stat"><span className="eyebrow">Made</span><span className="statn">{work.length}</span></div>
        <div className="stat"><span className="eyebrow">You kept</span><span className="statn">{kept.length}</span></div>
      </div>

      <div className="cols wide-left">
        <div className="stack">
          {waiting.length ? (
            <section>
              <div className="panel-head bare"><h2>Waiting for your pick</h2></div>
              <WorkGrid items={waiting} showWho={false} />
            </section>
          ) : null}
          <section>
            <div className="panel-head bare"><h2>Everything {p.name} made</h2></div>
            {work.length ? <WorkGrid items={work} showWho={false} /> : <Empty icon="folder" title="Nothing yet">{p.name}'s work shows up here.</Empty>}
          </section>
        </div>
        <div className="stack">
          <section className="panel">
            <AskForm to={p.slug} dbOn={dbOn} title={`Ask ${p.name}`} placeholder={`What should ${p.name} do next?`} />
          </section>
          {p.jobs.length ? (
            <section className="panel">
              <div className="panel-head"><h2>Ideas for {p.name}</h2></div>
              <div className="quicks">
                {p.jobs.slice(0, 4).map((j) => <QuickAsk key={j} to={p.slug} text={j} dbOn={dbOn} />)}
              </div>
            </section>
          ) : null}
        </div>
      </div>
    </div>
  );
}
