import Link from "next/link";
import { notFound } from "next/navigation";
import { hqState } from "@/lib/db";
import { workFiles, withDecisions, teammate, renderMd, fmtDate } from "@/lib/hq";
import { DecideBar, StatusPill, Avatar } from "@/components/ui";
import { Icon } from "@/components/Icon";

export async function generateMetadata({ params }) {
  const { who, file } = await params;
  const w = workFiles().find((x) => x.id === `${who}/${file}`);
  return { title: w ? w.title : "Work" };
}

export default async function WorkPage({ params }) {
  const { who, file } = await params;
  const state = await hqState();
  const w = withDecisions(workFiles(), state).find((x) => x.id === `${who}/${file}`);
  if (!w) notFound();
  const p = teammate(who);
  const dbOn = state.on && !state.error;

  return (
    <div className="work-page">
      <article className="doc">
        <Link href={p ? `/t/${p.slug}` : "/library"} className="back"><Icon name="arrow" size={14} /> {p ? p.name : "Library"}</Link>
        <div className="wmeta big">
          <Avatar name={w.by} size="sm" /> {w.by}{p ? ` · ${p.title}` : ""} · {fmtDate(w.date)} <StatusPill status={w.status} picked={w.picked} />
        </div>
        <h1>{w.title}</h1>
        {w.summary ? <p className="lead">{w.summary}</p> : null}
        <div className="md" dangerouslySetInnerHTML={{ __html: renderMd(w.content) }} />
      </article>
      <aside className="work-side">
        <DecideBar w={w} dbOn={dbOn} />
        {!w.waiting && !["picked", "kept", "wiped"].includes(w.status) ? (
          <div className="decided calm"><Icon name="check" size={18} /><div><b>Nothing to pick</b><p className="muted">This one is for your information.</p></div></div>
        ) : null}
      </aside>
    </div>
  );
}
