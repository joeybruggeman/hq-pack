import Link from "next/link";
import { hqState } from "@/lib/db";
import { workFiles, withDecisions, team } from "@/lib/hq";
import { PageHead, WorkGrid, Empty } from "@/components/ui";

export const metadata = { title: "Library" };

const STATUSES = [
  ["", "Everything"],
  ["waiting", "Waits for you"],
  ["kept", "Kept or picked"],
  ["done", "Done"],
  ["wiped", "Wiped"],
];

export default async function Library({ searchParams }) {
  const sp = await searchParams;
  const who = typeof sp.who === "string" ? sp.who : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const state = await hqState();
  const all = withDecisions(workFiles(), state);
  const items = all.filter(
    (w) =>
      (!who || w.who === who) &&
      (!status ||
        (status === "waiting" ? w.waiting : status === "kept" ? ["kept", "picked"].includes(w.status) : w.status === status))
  );
  const people = team().filter((p) => all.some((w) => w.who === p.slug));
  const q = (k, v) => {
    const o = { who, status, [k]: v };
    const s = new URLSearchParams(Object.entries(o).filter(([, x]) => x)).toString();
    return s ? `/library?${s}` : "/library";
  };

  return (
    <div className="stack">
      <PageHead title="Library" sub={`Everything your team made. ${all.length} ${all.length === 1 ? "piece" : "pieces"} so far.`} />
      <div className="filters">
        <div className="seg">
          {STATUSES.map(([v, l]) => (
            <Link key={v} href={q("status", v)} className={status === v ? "on" : ""}>{l}</Link>
          ))}
        </div>
        {people.length > 1 ? (
          <div className="seg">
            <Link href={q("who", "")} className={!who ? "on" : ""}>Everyone</Link>
            {people.map((p) => (
              <Link key={p.slug} href={q("who", p.slug)} className={who === p.slug ? "on" : ""}>{p.name}</Link>
            ))}
          </div>
        ) : null}
      </div>
      {items.length ? <WorkGrid items={items} /> : <Empty icon="folder" title="Nothing here">Try another filter.</Empty>}
    </div>
  );
}
