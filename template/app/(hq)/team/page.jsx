import Link from "next/link";
import { hqState } from "@/lib/db";
import { team, workFiles, withDecisions, renderMd, section, chief, fmtDate } from "@/lib/hq";
import { PageHead, Avatar } from "@/components/ui";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Team" };

export default async function Team() {
  const state = await hqState();
  const work = withDecisions(workFiles(), state);
  const cos = chief();
  const plan = cos ? section(cos.content, "Team plan") : "";
  return (
    <div className="stack">
      <PageHead title="Your team" sub="You talk to your Chief of staff. Your Chief of staff hands the work to the right person." />
      <div className="people">
        {team().map((p) => {
          const mine = work.filter((w) => w.who === p.slug);
          const isCos = p.role === "chief-of-staff";
          return (
            <Link key={p.slug} href={isCos ? "/team" : `/t/${p.slug}`} className={`pcard${isCos ? " lead" : ""}`}>
              <Avatar name={p.name} size="lg" />
              <b>{p.name}</b>
              <span className="eyebrow">{p.title}</span>
              <p>{isCos ? "Runs the team, your one contact. Open Claude in your HQ folder to talk to me." : p.mission}</p>
              <small className="muted">{isCos ? `Since ${fmtDate(p.hired)}` : `${mine.length} made · ${mine.filter((w) => w.waiting).length} waiting`}</small>
            </Link>
          );
        })}
        <Link href="/team/hire" className="pcard add">
          <span className="avatar lg ghost"><Icon name="plus" size={22} /></span>
          <b>Hire someone</b>
          <p>Each new teammate gets their own place in this HQ.</p>
        </Link>
      </div>
      {plan ? (
        <section className="panel md">
          <h2 className="card-title">Team plan</h2>
          <div dangerouslySetInnerHTML={{ __html: renderMd(plan) }} />
        </section>
      ) : null}
    </div>
  );
}
