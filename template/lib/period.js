// The date filter on Today and Performance. Days are "YYYY-MM-DD". Shared by the pages (server) and the filter (browser).
export const PERIODS = [
  { key: "today", label: "Today", days: 1 },
  { key: "yesterday", label: "Yesterday", days: 1 },
  { key: "7d", label: "7 days", days: 7 },
  { key: "14d", label: "14 days", days: 14 },
  { key: "30d", label: "30 days", days: 30 },
  { key: "max", label: "Max" },
];
export const DEFAULT = "7d";
export const COOKIE = "hq_period";

const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v || "");
export const shift = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const span = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1;
export const nice = (day, year) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}), timeZone: "UTC" });

/** The cookie holds "7d", or "2026-12-01_2026-12-10" for own dates. Anything else is the default. */
export function parse(value) {
  const [from, to] = String(value || "").split("_");
  if (isDay(from) && isDay(to) && from <= to) return { key: "custom", from, to };
  return { key: PERIODS.some((p) => p.key === value) ? value : DEFAULT };
}

/**
 * Which days a choice means for this data. `days` has one row per day, `loaded` is the day Claude read the numbers:
 * that day was not over yet, so only Today shows it. The other choices count full days and end on the last full day.
 */
export function period(choice, days, loaded, now) {
  const all = days || [];
  const full = all.filter((d) => d.date < loaded);
  const first = full[0]?.date || null;
  const last = full[full.length - 1]?.date || null;
  const out = (from, to, label, versus) => {
    const n = span(from, to);
    const before = { from: shift(from, -n), to: shift(from, -1) };
    return { key: choice.key, from, to, n, label, partial: false, first, last, prev: versus && first && before.from >= first ? { ...before, label: versus } : null };
  };
  const none = (day, label) => ({ key: choice.key, from: day, to: day, n: 1, label, partial: false, first, last, prev: null, missing: true });

  if (choice.key === "today") {
    const there = loaded === now && all.some((d) => d.date === now);
    return there ? { ...out(now, now, "today"), partial: true } : none(now, "today");
  }
  if (!last) return none(now, "no full days yet");
  if (choice.key === "yesterday") {
    const day = shift(now, -1);
    return day <= last && day >= first ? out(day, day, "yesterday", "the day before") : none(day, "yesterday");
  }
  if (choice.key === "max") return out(first, last, `${span(first, last)} days`);
  if (choice.key === "custom") {
    const from = choice.from < first ? first : choice.from;
    const to = choice.to > last ? last : choice.to;
    if (from > to) return none(choice.from, "your dates");
    const n = span(from, to);
    return out(from, to, from === to ? nice(from) : `${n} days`, n === 1 ? "the day before" : `${n} days before`);
  }
  const n = PERIODS.find((p) => p.key === choice.key).days;
  const want = shift(last, 1 - n);
  const from = want < first ? first : want;
  const real = span(from, last);
  return out(from, last, `last ${real} days`, n === 7 ? "week before" : `${real} days before`);
}

export const inside = (days, p) => (p ? (days || []).filter((d) => d.date >= p.from && d.date <= p.to) : []);

/** One or two bars say nothing: a short choice is shown within the two weeks around it. */
export function around(days, p) {
  if (p.n >= 7) return inside(days, p);
  return (days || []).filter((d) => d.date <= p.to).slice(-14);
}
