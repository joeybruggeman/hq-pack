import Link from "next/link";
import { creatives, facets, money } from "@/lib/data";
import { PageHead, Empty, Status } from "@/components/ui";
import { Icon } from "@/components/Icon";

export const metadata = { title: "Creatives" };

const LABEL = { angle: "Angle", format: "Format", product: "Product", hook: "Hook", status: "Used" };
const SORTS = { recent: "Newest first", spend: "Most spend", code: "Code" };

export default async function Creatives({ searchParams }) {
  const q = await searchParams;
  const lib = creatives();
  if (!lib || !lib.items.length) {
    return (
      <div className="stack">
        <PageHead title="Creatives" sub="All your ad creatives in one place, with a code, tags and how they ran." />
        <Empty icon="image" title="Your creative library is empty">
          Tell Claude: “set up my creative library”. It reads the Google Drive folders you name, gives every creative a code and
          tags, and links them to your Meta ads. Your files stay in your Drive.
        </Empty>
      </div>
    );
  }
  const f = facets(lib.items);
  const text = String(q.q || "").toLowerCase().trim();
  let list = lib.items.filter(
    (c) =>
      ["angle", "format", "product", "hook", "status"].every((k) => !q[k] || c[k] === q[k]) &&
      (!text || [c.code, c.title, c.hookLine, c.file, c.angle, c.creator].some((v) => String(v || "").toLowerCase().includes(text))),
  );
  const sort = SORTS[q.sort] ? q.sort : "recent";
  list = [...list].sort((a, b) =>
    sort === "spend" ? (b.perf.spend || 0) - (a.perf.spend || 0) : sort === "code" ? a.code.localeCompare(b.code, undefined, { numeric: true }) : String(b.added || "").localeCompare(String(a.added || "")),
  );
  const live = lib.items.filter((c) => c.status === "live").length;
  const never = lib.items.filter((c) => c.status === "never").length;

  return (
    <div className="stack">
      <PageHead title="Creatives" sub={`${lib.items.length} creatives · ${live} live in an ad · ${never} never used. Originals stay in your Google Drive.`} />

      <form className="filters" method="get">
        <label className="field grow">
          <span>Search</span>
          <input type="search" name="q" defaultValue={q.q || ""} placeholder="code, hook, file name" />
        </label>
        {Object.keys(LABEL).map((k) =>
          f[k].length ? (
            <label key={k} className="field">
              <span>{LABEL[k]}</span>
              <select name={k} defaultValue={q[k] || ""}>
                <option value="">All</option>
                {f[k].map(([v, n]) => (
                  <option key={v} value={v}>{v} ({n})</option>
                ))}
              </select>
            </label>
          ) : null,
        )}
        <label className="field">
          <span>Sort</span>
          <select name="sort" defaultValue={sort}>
            {Object.entries(SORTS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <button className="pill-btn dark" type="submit">Filter</button>
        {Object.keys(q).length ? <Link className="link-btn" href="/creatives">Clear</Link> : null}
      </form>

      <p className="count">{list.length} shown</p>

      {list.length ? (
        <div className="cgrid">
          {list.map((c) => (
            <Link key={c.code} href={`/creatives/${c.code}`} className="ccard">
              <span className="cthumb">
                {c.thumb ? <img src={c.thumb} alt={c.title || c.code} loading="lazy" /> : <Icon name="image" size={28} />}
                <span className="ccode">{c.code}</span>
                {c.type === "video" ? <span className="ctype"><Icon name="play" size={12} />{c.seconds ? `${Math.round(c.seconds)}s` : "video"}</span> : null}
              </span>
              <span className="cbody">
                <span className="cmeta"><Status status={c.status} />{c.perf.spend ? <span className="muted">{money(c.perf.spend, lib.currency || "EUR")}</span> : null}</span>
                <b>{c.title || c.file}</b>
                <span className="ctags">{[c.angle, c.format, c.hook].filter(Boolean).join(" · ")}</span>
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <Empty icon="search" title="Nothing matches">Try fewer filters.</Empty>
      )}
    </div>
  );
}
