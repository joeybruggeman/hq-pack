import { notFound } from "next/navigation";
import { hqState } from "@/lib/db";
import { teammate, workFiles, withDecisions, renderMd } from "@/lib/hq";
import { PageHead, WorkGrid, Empty, QuickAsk } from "@/components/ui";

export async function generateMetadata({ params }) {
  const { slug, tab } = await params;
  const p = teammate(slug);
  const t = p?.tabs.find((x) => x.key === tab);
  return { title: p ? `${t ? t.label : "Card"} · ${p.name}` : "Team" };
}

export default async function PersonTab({ params }) {
  const { slug, tab } = await params;
  const p = teammate(slug);
  if (!p || p.role === "chief-of-staff") notFound();

  if (tab === "card") {
    return (
      <div className="stack">
        <PageHead title={`${p.name}'s card`} sub={`What ${p.name} owns, reads first and never does. Your Chief of staff keeps it up to date.`} />
        <section className="panel md" dangerouslySetInnerHTML={{ __html: renderMd(p.content) }} />
      </div>
    );
  }

  const t = p.tabs.find((x) => x.key === tab);
  if (!t) notFound();
  const state = await hqState();
  const dbOn = state.on && !state.error;
  const first = p.tabs[0]?.key;
  // Work without a kind lands in the first tab
  const items = withDecisions(workFiles(), state).filter((w) => w.who === slug && (w.kind === tab || (!w.kind && tab === first)));

  return (
    <div className="stack">
      <PageHead title={t.label} sub={`${p.name}'s ${t.label.toLowerCase()}, newest first.`} />
      {items.length ? (
        <WorkGrid items={items} showWho={false} />
      ) : (
        <div className="stack">
          <Empty icon="folder" title={`No ${t.label.toLowerCase()} yet`}>Ask {p.name} and it shows up here.</Empty>
          <div className="quicks narrow">
            <QuickAsk to={p.slug} text={`Make a first set of ${t.label.toLowerCase()} for us`} dbOn={dbOn} />
          </div>
        </div>
      )}
    </div>
  );
}
