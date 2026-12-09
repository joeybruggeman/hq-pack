// Building blocks every HQ page uses. Buttons post to the server actions in app/actions.js.
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Submit } from "@/components/Submit";
import { tick, decide, ask } from "@/app/actions";
import { fmtDate, verdictOf } from "@/lib/hq";

export function PageHead({ eyebrow, title, sub, children }) {
  return (
    <div className="page-head">
      <div>
        {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
        <h1>{title}</h1>
        {sub ? <p className="sub">{sub}</p> : null}
      </div>
      {children ? <div className="page-head-side">{children}</div> : null}
    </div>
  );
}

export function Avatar({ name, size = "" }) {
  return <span className={`avatar ${size}`}>{(name || "?")[0].toUpperCase()}</span>;
}

const STATUS = {
  proposal: "pick one",
  draft: "keep or wipe",
  done: "done",
  kept: "kept",
  wiped: "wiped",
};
export function StatusPill({ status, picked }) {
  const label = status === "picked" ? `picked ${picked}` : STATUS[status] || status;
  return <span className={`pill s-${status}`}>{label}</span>;
}

export function Empty({ icon = "inbox", title, children }) {
  return (
    <div className="empty">
      <Icon name={icon} size={22} />
      <div>
        {title ? <b>{title}</b> : null}
        <p>{children}</p>
      </div>
    </div>
  );
}

export function WorkCard({ w, showWho = true }) {
  const cover = w.images[0];
  return (
    <Link href={`/w/${w.id}`} className={`wcard${w.waiting ? " waiting" : ""}`}>
      {cover ? (
        <span className="wcover">
          <img src={cover.src} alt={cover.alt} loading="lazy" />
        </span>
      ) : null}
      <span className="wbody">
        <span className="wmeta">
          {showWho ? <><Avatar name={w.by} size="xs" /> {w.by} · </> : null}
          {fmtDate(w.date)}
          <StatusPill status={w.status} picked={w.picked} />
        </span>
        <b>{w.title}</b>
        {w.summary ? <span className="wsum">{w.summary}</span> : null}
      </span>
    </Link>
  );
}

export function WorkGrid({ items, showWho = true }) {
  return (
    <div className="wgrid">
      {items.map((w) => (
        <WorkCard key={w.id} w={w} showWho={showWho} />
      ))}
    </div>
  );
}

const OFF = "Buttons are off. Ask your Chief of staff: turn on my HQ buttons.";

export function NeedsList({ items, dbOn, showDone = false }) {
  const list = showDone ? items : items.filter((i) => !i.done);
  if (!list.length) return <Empty icon="check" title="Nothing waits for you">Your team adds a line here when they need you.</Empty>;
  return (
    <ul className="needs">
      {list.map((n) => (
        <li key={n.text} className={n.done ? "done" : ""}>
          <form action={tick}>
            <input type="hidden" name="text" value={n.text} />
            <input type="hidden" name="done" value={n.done ? "0" : "1"} />
            <Submit className="tickbox" disabled={!dbOn} title={dbOn ? (n.done ? "Open again" : "Mark as done") : OFF}>
              {n.done ? <Icon name="check" size={14} /> : null}
            </Submit>
          </form>
          <span className="needs-text">{n.label}</span>
          {n.who ? <span className="who-chip">{n.who}</span> : null}
        </li>
      ))}
    </ul>
  );
}

export function AskForm({ people, to = "", dbOn, placeholder, title = "Ask your team" }) {
  return (
    <form action={ask} className="askform">
      <div className="askhead">
        <Icon name="send" size={16} />
        <b>{title}</b>
      </div>
      <textarea name="note" rows={3} required placeholder={placeholder || "What do you need? Your Chief of staff picks it up and hands it to the right person."} disabled={!dbOn} />
      <div className="askrow">
        {people ? (
          <select name="for" defaultValue={to} disabled={!dbOn} aria-label="For whom">
            <option value="">Chief of staff decides</option>
            {people.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name} ({p.title})
              </option>
            ))}
          </select>
        ) : (
          <input type="hidden" name="for" value={to} />
        )}
        <Submit disabled={!dbOn} title={dbOn ? "" : OFF}>Send</Submit>
      </div>
      {!dbOn ? <p className="hint">{OFF}</p> : null}
    </form>
  );
}

export function QuickAsk({ to, text, dbOn }) {
  return (
    <form action={ask} className="quick">
      <input type="hidden" name="for" value={to} />
      <input type="hidden" name="note" value={text} />
      <span>{text}</span>
      <Submit className="btn ghost sm" disabled={!dbOn} title={dbOn ? "" : OFF}>Ask for this</Submit>
    </form>
  );
}

// Pick an option, keep, wipe, or change your mind. Shown on every piece of work that waits for the owner.
export function DecideBar({ w, dbOn }) {
  const d = w.decision;
  const decided = ["picked", "kept", "wiped"].includes(w.status);
  if (decided) {
    return (
      <div className="decided">
        <Icon name="check" size={18} />
        <div>
          <b>You {verdictOf(d ? d.value : w.status === "picked" ? w.picked : w.status)}</b>
          {w.status === "picked" ? <p>{w.options.find((o) => o.n === w.picked)?.title}</p> : null}
          {d?.note ? <p>“{d.note}”</p> : null}
          <p className="muted">{d && !d.synced ? `${w.by} gets this the next time your Chief of staff starts.` : "Your team has this."}</p>
        </div>
        <form action={decide}>
          <input type="hidden" name="target" value={w.id} />
          <input type="hidden" name="value" value="open" />
          <Submit className="btn ghost sm" disabled={!dbOn}>Change</Submit>
        </form>
      </div>
    );
  }
  if (!w.waiting) return null;
  return (
    <form action={decide} className="decide">
      <input type="hidden" name="target" value={w.id} />
      <p className="eyebrow">{w.options.length ? "Your pick" : "Keep it?"}</p>
      {w.options.length ? (
        <div className="opts">
          {w.options.map((o) => (
            <Submit key={o.n} className="opt" name="value" value={o.n} disabled={!dbOn} title={dbOn ? o.text : OFF}>
              <span className="optn">{o.n}</span>
              <span>{o.title}</span>
            </Submit>
          ))}
        </div>
      ) : (
        <div className="opts row">
          <Submit className="btn" name="value" value="kept" disabled={!dbOn}>Keep</Submit>
          <Submit className="btn ghost" name="value" value="wiped" disabled={!dbOn}>Wipe</Submit>
        </div>
      )}
      <textarea name="note" rows={2} placeholder="Why? (optional, helps your team learn what you like)" disabled={!dbOn} />
      {w.options.length ? (
        <Submit className="link-btn" name="value" value="wiped" disabled={!dbOn}>None of these</Submit>
      ) : null}
      {!dbOn ? <p className="hint">{OFF}</p> : null}
    </form>
  );
}
