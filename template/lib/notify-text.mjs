// The words of the daily notification, from data/numbers.json. Used by the HQ online and by lib/notify.mjs on the computer.
export function dayText(file, today) {
  const rows = (file?.shop?.days || []).filter((d) => d.date < today).sort((a, z) => (a.date < z.date ? -1 : 1));
  const d = rows[rows.length - 1];
  if (!d) return null;
  const money = (v) => new Intl.NumberFormat("en-GB", { style: "currency", currency: file.currency || "EUR", maximumFractionDigits: 0 }).format(v);
  const y = new Date(`${today}T12:00:00Z`);
  y.setUTCDate(y.getUTCDate() - 1);
  const fresh = d.date === y.toISOString().slice(0, 10);
  const title = fresh ? "Yesterday in your shop" : new Date(`${d.date}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
  const spend = (file.ads?.days || []).find((a) => a.date === d.date)?.spend;
  const parts = [];
  if (d.sales != null) parts.push(`${money(d.sales)} in sales`);
  if (d.orders != null) parts.push(`${d.orders} ${d.orders === 1 ? "order" : "orders"}`);
  if (spend != null) parts.push(`${money(spend)} on ads`);
  return parts.length ? { title, body: `${parts.join(", ")}.`, url: "/", date: d.date, fresh } : null;
}
