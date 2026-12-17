// A small bar chart in plain SVG: one bar per day, the days the owner picked in the accent colour.
export function Bars({ days, from, to, valueKey = "sales", height = 120, label, unit = "" }) {
  if (!days?.length) return null;
  const max = Math.max(...days.map((d) => d[valueKey] || 0), 1);
  const w = 100 / days.length;
  return (
    <figure className="bars" aria-label={label}>
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" role="img">
        {days.map((d, i) => {
          const h = ((d[valueKey] || 0) / max) * (height - 4);
          const recent = from ? d.date >= from && d.date <= to : true;
          return (
            <rect key={d.date} x={i * w + w * 0.15} y={height - h} width={w * 0.7} height={h} rx="0.6" className={recent ? "bar recent" : "bar"}>
              <title>{`${d.date}: ${unit ? (d[valueKey] || 0).toFixed(1) + unit : Math.round(d[valueKey])}`}</title>
            </rect>
          );
        })}
      </svg>
      <figcaption>
        <span>{days[0].date.slice(5).split("-").reverse().join("/")}</span>
        <span>{days[days.length - 1].date.slice(5).split("-").reverse().join("/")}</span>
      </figcaption>
    </figure>
  );
}
