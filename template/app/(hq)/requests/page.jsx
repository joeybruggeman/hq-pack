import { hqState } from "@/lib/db";
import { requests, teammates, fmtDate } from "@/lib/hq";
import { PageHead, AskForm, Empty } from "@/components/ui";

export const metadata = { title: "Requests" };

export default async function Requests() {
  const state = await hqState();
  const dbOn = state.on && !state.error;
  const list = requests(state);
  return (
    <div className="cols wide-left">
      <div className="stack">
        <PageHead title="Requests" sub="What you asked your team. New ones go to your Chief of staff the next time you open Claude in your HQ folder." />
        <section className="panel">
          {list.length ? (
            <ul className="rows">
              {list.map((r, i) => (
                <li key={i} className="row-static">
                  <span className="row-main">
                    <b>{r.text}</b>
                    <small>For {r.for || "Chief of staff"} · {fmtDate(r.date)}</small>
                  </span>
                  <span className={`pill r-${r.status.replace(/\s/g, "-")}`}>{r.status}</span>
                </li>
              ))}
            </ul>
          ) : (
            <Empty icon="send" title="No requests yet">Ask for anything: a page, an ad idea, a reply to a review.</Empty>
          )}
        </section>
      </div>
      <section className="panel sticky">
        <AskForm people={teammates()} dbOn={dbOn} />
      </section>
    </div>
  );
}
