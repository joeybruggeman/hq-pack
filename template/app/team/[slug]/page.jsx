import Link from "next/link";
import { notFound } from "next/navigation";
import { team, work, roleTitle, renderMd } from "@/lib/hq";

export const dynamicParams = false;
export function generateStaticParams() {
  const people = team();
  return people.length ? people.map((p) => ({ slug: p.slug })) : [{ slug: "chief-of-staff" }];
}

export default async function Person({ params }) {
  const { slug } = await params;
  const p = team().find((x) => x.slug === slug);
  if (!p) notFound();
  const theirs = work().filter((w) => w.who === slug);
  return (
    <article className="doc">
      <Link href="/" className="back">Back to HQ</Link>
      <h1>{p.name}</h1>
      <div className="meta">
        {roleTitle(p.role)}
        {p.hired ? ` · on the team since ${p.hired}` : ""}
      </div>
      {theirs.length ? (
        <div className="section" style={{ marginTop: 0, marginBottom: 28 }}>
          <h2 style={{ marginBottom: 12 }}>Work</h2>
          <div className="works">
            {theirs.map((w) => (
              <Link key={w.file} href={`/w/${w.who}/${w.file}`} className="work">
                <div className="meta">
                  <span className={`pill ${w.status}`}>{w.status}</span>
                  <span>{w.date}</span>
                </div>
                <h3>{w.title}</h3>
                {w.summary ? <p>{w.summary}</p> : null}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
      <div className="md" dangerouslySetInnerHTML={{ __html: renderMd(p.content) }} />
    </article>
  );
}
