// Building blocks every HQ page uses.
import { Icon } from "@/components/Icon";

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

const STATUS = { live: "live", stopped: "stopped", never: "never used" };
export function Status({ status }) {
  return <span className={`status s-${status}`}><i />{STATUS[status] || status}</span>;
}

export function Chip({ children, tint = "grey" }) {
  return <span className={`chip t-${tint}`}>{children}</span>;
}

// What waits for the owner. Read only: the owner tells Claude, Claude ticks it off in hq/needs-you.md.
export function NeedsList({ items }) {
  const open = items.filter((i) => !i.done);
  if (!open.length) return <Empty icon="check" title="Nothing waits for you">Claude adds a line here when it needs you.</Empty>;
  return (
    <ul className="needs">
      {open.map((n) => (
        <li key={n.text}><span className="dot" />{n.text}</li>
      ))}
    </ul>
  );
}
