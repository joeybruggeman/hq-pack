// A small bar chart in plain SVG: one bar per day, the days the owner picked in the accent colour.
import { nice } from "@/lib/period";

/** Point at a bar (or tap it) to see that day. `items` = one { date, value, sub } per bar, in the same order. */
export function Tips({ items }) {
  return (
    <div className="tips">
      {items.map((t, i) => (
        <span key={t.date} className={`tip${i < items.length * 0.25 ? " l" : i >= items.length * 0.75 ? " r" : ""}`} tabIndex={-1}>
          <span className="tip-box"><b>{t.value}</b><small>{nice(t.date)}{t.sub ? ` · ${t.sub}` : ""}</small></span>
        </span>
      ))}
    </div>
  );
}

export function Bars({ days, from, to, valueKey = "sales", height = 120, label, tip }) {
  if (!days?.length) return null;
  const max = Math.max(...days.map((d) => d[valueKey] || 0), 1);
  const w = 100 / days.length;
  return (
    <figure className="bars" aria-label={label}>
      <div className="bars-plot">
        <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" role="img">
          {days.map((d, i) => {
            const h = ((d[valueKey] || 0) / max) * (height - 4);
            const recent = from ? d.date >= from && d.date <= to : true;
            return <rect key={d.date} x={i * w + w * 0.15} y={height - h} width={w * 0.7} height={h} rx="0.6" className={recent ? "bar recent" : "bar"} />;
          })}
        </svg>
        <Tips items={days.map((d) => ({ date: d.date, ...(tip ? tip(d) : { value: String(Math.round(d[valueKey] || 0)) }) }))} />
      </div>
      <figcaption>
        <span>{days[0].date.slice(5).split("-").reverse().join("/")}</span>
        <span>{days[days.length - 1].date.slice(5).split("-").reverse().join("/")}</span>
      </figcaption>
    </figure>
  );
}
