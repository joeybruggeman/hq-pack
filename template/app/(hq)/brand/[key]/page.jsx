import { notFound } from "next/navigation";
import { BRAND_TABS, baseFile, brand, brandSummary, renderMd, hasContent, onColor } from "@/lib/hq";
import { moments } from "@/lib/data";
import { PageHead, Empty } from "@/components/ui";
import { Moments } from "@/components/Moments";

export async function generateMetadata({ params }) {
  const { key } = await params;
  return { title: BRAND_TABS.find((t) => t.key === key)?.label || "Brand" };
}

const SUB = {
  business: "What you sell, to whom, and how. Claude reads this first, every time.",
  customers: "Who buys, why, and in their own words.",
  moments: "The seconds in a buyer's day where they need you, in their own words. Every angle starts here.",
  proof: "The only claims Claude may make. Nothing outside this list goes out.",
  voice: "How your brand sounds. Words you always and never use.",
  look: "Your colours, fonts and logo. Claude uses them in everything it makes for you.",
  owner: "How you like to work. Claude reads this before every task.",
};

// Split a file into its ## sections, so each one becomes its own card.
function sections(content) {
  const parts = content.split(/^##\s+/m);
  const intro = parts.shift();
  return { intro, cards: parts.map((p) => ({ title: p.split("\n")[0].trim(), body: p.split("\n").slice(1).join("\n") })).filter((c) => c.body.trim()) };
}

export default async function BrandPage({ params }) {
  const { key } = await params;
  const tab = BRAND_TABS.find((t) => t.key === key);
  if (!tab) notFound();
  if (key === "moments") return <Moments bank={moments()} sub={SUB.moments} />;
  const file = baseFile(key);
  const b = brand();
  const filled = hasContent(file.content);

  if (key === "look") {
    const colours = [
      ["Primary", b.primary],
      ["Accent", b.accent],
      ["Background", b.background],
      ["Text", b.text],
    ];
    const google = (f) => (f ? `https://fonts.googleapis.com/css2?family=${encodeURIComponent(f).replace(/%20/g, "+")}&display=swap` : "");
    const family = (f, rest) => (f ? `"${f.replace(/["\\]/g, "")}", ${rest}` : rest);
    return (
      <div className="stack">
        {[...new Set([b.headingFont, b.bodyFont])].filter(Boolean).map((f) => <link key={f} rel="stylesheet" href={google(f)} />)}
        <PageHead title="Look" sub={SUB.look} />
        <div className="swatch-row">
          {colours.map(([n, c]) => (
            <div key={n} className="swatch-card" style={{ background: c, color: onColor(c) }}>
              <span className="eyebrow">{n}</span>
              <b>{c.toUpperCase()}</b>
            </div>
          ))}
        </div>
        <div className="cols">
          <section className="panel">
            <p className="eyebrow">Headings · {b.headingFont || "not set yet"}</p>
            <p className="specimen" style={{ fontFamily: family(b.headingFont, "sans-serif") }}>{b.tagline || b.name}</p>
            <p className="eyebrow" style={{ marginTop: 18 }}>Body · {b.bodyFont || "not set yet"}</p>
            <p style={{ fontFamily: family(b.bodyFont, "sans-serif") }}>The quick brown fox jumps over the lazy dog. 0123456789</p>
          </section>
          <section className="panel logo-panel">
            <p className="eyebrow">Logo</p>
            {b.logo ? <img src={b.logo} alt={`${b.name} logo`} /> : <p className="muted">No logo yet. Ask Claude to add it.</p>}
          </section>
        </div>
        {filled ? <section className="panel md" dangerouslySetInnerHTML={{ __html: renderMd(file.content) }} /> : null}
      </div>
    );
  }

  if (!filled) {
    return (
      <div className="stack">
        <PageHead title={tab.label} sub={SUB[key]} />
        <Empty icon="pen" title="Not filled in yet">Ask Claude to fill this in with you.</Empty>
      </div>
    );
  }

  const { intro, cards } = sections(file.content);
  const sum = brandSummary();
  const side =
    key === "business" ? (
      <div className="chips">{sum.sells.slice(0, 4).map((s) => <span key={s} className="chip">{s.split(",")[0]}</span>)}</div>
    ) : key === "proof" ? (
      <span className="bignum">{sum.proofCount}<small> claims</small></span>
    ) : key === "customers" ? (
      <span className="bignum">{sum.types.length}<small> buyer types</small></span>
    ) : null;

  return (
    <div className="stack">
      <PageHead title={key === "business" ? b.name : tab.label} sub={key === "business" && b.tagline ? b.tagline : SUB[key]}>{side}</PageHead>
      {intro.trim() && hasContent(intro) ? <section className="panel md" dangerouslySetInnerHTML={{ __html: renderMd(intro.replace(/^#\s.*$/m, "")) }} /> : null}
      <div className={key === "customers" ? "cardgrid" : "stack"}>
        {cards.map((c) => (
          <section key={c.title} className="panel md">
            <h2 className="card-title">{c.title.replace(/^Buyer type \d+:\s*/i, "")}</h2>
            <div dangerouslySetInnerHTML={{ __html: renderMd(c.body) }} />
          </section>
        ))}
      </div>
    </div>
  );
}
