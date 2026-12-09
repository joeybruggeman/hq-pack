import { hqState } from "@/lib/db";
import { needsYou, workFiles, withDecisions } from "@/lib/hq";
import { PageHead, NeedsList, WorkGrid } from "@/components/ui";

export const metadata = { title: "Needs you" };

export default async function NeedsYouPage() {
  const state = await hqState();
  const dbOn = state.on && !state.error;
  const needs = needsYou(state);
  const waiting = withDecisions(workFiles(), state).filter((w) => w.waiting);
  return (
    <div className="stack">
      <PageHead title="Needs you" sub="Everything your team is waiting on. Tick a line when it is done." />
      <section className="panel">
        <NeedsList items={needs} dbOn={dbOn} showDone />
      </section>
      {waiting.length ? (
        <section>
          <div className="panel-head bare"><h2>Work that waits for your pick</h2></div>
          <WorkGrid items={waiting} />
        </section>
      ) : null}
    </div>
  );
}
