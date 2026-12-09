import Link from "next/link";
import { hqState } from "@/lib/db";
import { brand, teammates, chief, needsYou, workFiles, withDecisions, requests, daysAgo, fmtDate } from "@/lib/hq";
import { PageHead, NeedsList, AskForm, WorkGrid, Empty, Avatar, StatusPill } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { numbers, market } from "@/lib/data";
import { Kpis, Notes, Updated } from "@/components/numbers";
import { Bars } from "@/components/Bars";

export const metadata = { title: "Today" };

export default async function Today() {
  const state = await hqState();
  const dbOn = state.on && !state.error;
  const b = brand();
  const people = teammates();
  const work = withDecisions(workFiles(), state);
  const needs = needsYou(state);
  const openNeeds = needs.filter((n) => !n.done);
  const waiting = work.filter((w) => w.waiting);
  const week = work.filter((w) => daysAgo(w.date) <= 7);
  const kept = work.filter((w) => ["kept", "picked"].includes(w.status));
  const reqs = requests(state).filter((r) => r.status !== "done");
  const n = numbers();
  const m = market();
  const day = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  const stats = [
    { label: "Waits for you", value: openNeeds.length + waiting.length, href: "/needs-you", hot: openNeeds.length + waiting.length > 0 },
    { label: "New this week", value: week.length, href: "/library" },
    { label: "Kept or picked", value: kept.length, href: "/log" },
    { label: "Open requests", value: reqs.length, href: "/requests" },
  ];

  return (
    <div className="stack">
      <PageHead eyebrow={day} title={b.owner ? `Hi ${b.owner}` : "Today"} sub={`What your team did, and what waits for you at ${b.name}.`} />

      {n ? (
        <>
          <Kpis n={n} />
          <div className="cols">
            <section className="panel">
              <div className="panel-head">
                <h2>Sales per day</h2>
                <Link href="/numbers" className="more">Numbers <Icon name="arrow" size={14} /></Link>
              </div>
              <Bars days={n.shop?.days} label="Sales per day" />
            </section>
            <Notes notes={n.notes} title="What changed" />
          </div>
        </>
      ) : (
        <div className="stats">
          {stats.map((s) => (
            <Link key={s.label} href={s.href} className={`stat${s.hot ? " hot" : ""}`}>
              <span className="eyebrow">{s.label}</span>
              <span className="statn">{s.value}</span>
            </Link>
          ))}
        </div>
      )}

      <div className="cols">
        <div className="stack">
          <section className="panel">
            <div className="panel-head">
              <h2>Waiting for your pick</h2>
              <Link href="/library?status=waiting" className="more">All <Icon name="arrow" size={14} /></Link>
            </div>
            {waiting.length ? (
              <ul className="rows">
                {waiting.slice(0, 5).map((w) => (
                  <li key={w.id}>
                    <Link href={`/w/${w.id}`} className="row-link">
                      <Avatar name={w.by} size="sm" />
                      <span className="row-main">
                        <b>{w.title}</b>
                        <small>{w.by} · {fmtDate(w.date)}{w.options.length ? ` · ${w.options.length} options` : ""}</small>
                      </span>
                      <StatusPill status={w.status} picked={w.picked} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty icon="check" title="All picked">New proposals from your team show up here.</Empty>
            )}
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Needs you</h2>
              <Link href="/needs-you" className="more">All <Icon name="arrow" size={14} /></Link>
            </div>
            <NeedsList items={needs} dbOn={dbOn} />
          </section>
        </div>

        <div className="stack">
          <section className="panel">
            <AskForm people={people} dbOn={dbOn} />
          </section>
          <section className="panel">
            <div className="panel-head">
              <h2>Your team</h2>
              <Link href="/team/hire" className="more">Hire <Icon name="plus" size={14} /></Link>
            </div>
            <ul className="rows">
              {[chief(), ...people].filter(Boolean).map((p) => {
                const last = work.find((w) => w.who === p.slug);
                return (
                  <li key={p.slug}>
                    <Link href={p.role === "chief-of-staff" ? "/team" : `/t/${p.slug}`} className="row-link">
                      <Avatar name={p.name} size="sm" />
                      <span className="row-main">
                        <b>{p.name}</b>
                        <small>{p.role === "chief-of-staff" ? "Runs the team, your one contact" : last ? `Last: ${last.title}` : p.title}</small>
                      </span>
                      {p.role === "chief-of-staff" ? null : <span className="muted small">{p.title}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      {m?.takeaways?.length ? <Notes notes={m.takeaways.slice(0, 3)} title="From your market" more={{ href: "/market", label: "Market" }} /> : null}

      <section>
        <div className="panel-head bare">
          <h2>Latest from the team</h2>
          <Link href="/library" className="more">Library <Icon name="arrow" size={14} /></Link>
        </div>
        {work.length ? <WorkGrid items={work.slice(0, 6)} /> : <Empty icon="folder" title="Nothing yet">Work from your teammates lands here.</Empty>}
      </section>
      {n ? <Updated when={n.updated} sources="your shop and ads" /> : null}
    </div>
  );
}
