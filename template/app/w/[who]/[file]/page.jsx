import Link from "next/link";
import { notFound } from "next/navigation";
import { work, team, renderMd } from "@/lib/hq";

export const dynamicParams = false;
export function generateStaticParams() {
  const all = work();
  return all.length ? all.map((w) => ({ who: w.who, file: w.file })) : [{ who: "none", file: "none" }];
}

export default async function Work({ params }) {
  const { who, file } = await params;
  const w = work().find((x) => x.who === who && x.file === file);
  if (!w) notFound();
  const person = team().find((p) => p.slug === who);
  return (
    <article className="doc">
      <Link href={person ? `/team/${who}` : "/"} className="back">
        {person ? `Back to ${person.name}` : "Back to HQ"}
      </Link>
      <h1>{w.title}</h1>
      <div className="meta">
        <span className={`pill ${w.status}`}>{w.status}</span> {w.by} · {w.date}
      </div>
      <div className="md" dangerouslySetInnerHTML={{ __html: renderMd(w.content) }} />
    </article>
  );
}
