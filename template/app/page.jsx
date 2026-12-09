import Link from "next/link";
import { brand, needsYou, team, work, brandSummary, roleTitle, renderMd } from "@/lib/hq";

export const dynamic = "force-static";

function inline(text) {
  return { __html: renderMd(text).replace(/^<p>|<\/p>\s*$/g, "") };
}

export default function Home() {
  const b = brand();
  const needs = needsYou();
  const people = team();
  const latest = work().slice(0, 6);
  const s = brandSummary();

  return (
    <>
      <section className="hello">
        <h1>{b.name}</h1>
        {b.tagline ? <p>{b.tagline}</p> : null}
      </section>

      <div className="grid">
        <div className="card">
          <h2>
            Needs you <span className={needs.open.length ? "count" : "count zero"}>{needs.open.length}</span>
          </h2>
          {needs.open.length ? (
            <ul className="list">
              {needs.open.map((n, i) => (
                <li key={i}>
                  <span className="dot" />
                  <span dangerouslySetInnerHTML={inline(n.text)} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Nothing waits for you right now.</p>
          )}
          {needs.done ? (
            <Link href="/doc/needs-you" className="site" style={{ display: "inline-block", marginTop: 12 }}>
              {needs.done} done, see all
            </Link>
          ) : null}
        </div>

        <div className="card">
          <h2>The team</h2>
          {people.map((p) => (
            <Link key={p.slug} href={`/team/${p.slug}`} className="person">
              <span className="avatar">{p.name.slice(0, 1)}</span>
              <span>
                <b>{p.name}</b>
                <small>{p.role === "chief-of-staff" ? "Runs the team, your one contact" : roleTitle(p.role)}</small>
              </span>
            </Link>
          ))}
        </div>
      </div>

      <section className="section">
        <h2>Latest from the team</h2>
        {latest.length ? (
          <div className="works">
            {latest.map((w) => (
              <Link key={w.who + w.file} href={`/w/${w.who}/${w.file}`} className="work">
                <div className="meta">
                  <span className={`pill ${w.status}`}>{w.status}</span>
                  <span>{w.by}</span>
                  <span>{w.date}</span>
                </div>
                <h3>{w.title}</h3>
                {w.summary ? <p>{w.summary}</p> : null}
              </Link>
            ))}
          </div>
        ) : (
          <p className="empty">The first work lands here once your first teammate is hired.</p>
        )}
      </section>

      <section className="section">
        <h2>Your brand</h2>
        <div className="grid3">
          <Link href="/doc/business" className="bcard">
            <div className="label">Business</div>
            {s.sells.length ? (
              <div className="chips">
                {s.sells.map((x, i) => (
                  <span key={i} className="chip">{x}</span>
                ))}
              </div>
            ) : (
              <p>What you sell, prices and how you sell.</p>
            )}
          </Link>
          <Link href="/doc/customers" className="bcard">
            <div className="label">Customers</div>
            {s.types.length ? (
              <div className="chips">
                {s.types.map((t, i) => (
                  <span key={i} className="chip">{t}</span>
                ))}
              </div>
            ) : (
              <p>Who buys, and the words they use.</p>
            )}
          </Link>
          <Link href="/doc/proof" className="bcard">
            <div className="label">Proof</div>
            <div className="big">{s.proofCount}</div>
            <p style={{ marginTop: 6 }}>claims Claude may use</p>
          </Link>
          <Link href="/doc/voice" className="bcard">
            <div className="label">Voice</div>
            <p>{s.voice || "How the brand sounds."}</p>
          </Link>
          <Link href="/doc/look" className="bcard">
            <div className="label">Look</div>
            <div className="swatches">
              {[b.primary, b.accent, b.background, b.text].map((c, i) => (
                <span key={i} className="swatch" style={{ background: c }} />
              ))}
            </div>
            <p>
              {b.headingFont}
              {b.bodyFont !== b.headingFont ? ` and ${b.bodyFont}` : ""}
            </p>
          </Link>
          <Link href="/doc/log" className="bcard">
            <div className="label">Log</div>
            <p>What you kept and rejected, and why. Every teammate reads it first.</p>
          </Link>
        </div>
      </section>
    </>
  );
}
