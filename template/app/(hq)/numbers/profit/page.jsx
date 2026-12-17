import { profitData, costs } from "@/lib/data";
import { PageHead, Empty } from "@/components/ui";
import { ProfitBoard } from "@/components/ProfitBoard";
import { Days, Updated } from "@/components/numbers";
import { Period } from "@/components/Period";
import { around, inside, period } from "@/lib/period";
import { choice, now } from "@/lib/today";

export const metadata = { title: "Profit" };

export default async function Profit() {
  const d = profitData();
  if (!d?.days?.length) {
    return (
      <div className="stack">
        <PageHead title="Profit" sub="What is left after VAT, products, shipping, fees and ads." />
        <Empty icon="chart" title="No numbers yet">Tell Claude: “show my real profit”. It reads your sales and ad spend, then this page asks what things cost you.</Empty>
      </div>
    );
  }
  const t = now();
  const p = period(await choice(), d.days, String(d.updated || t).slice(0, 10), t);
  return (
    <div className="stack">
      <PageHead title="Profit" sub={`What is left after VAT, products, shipping, fees and ads.${d.without?.length ? ` Without ${d.without.join(", ")}.` : ""}`}><Period p={p} /></PageHead>
      <Days p={p} when={d.updated} />
      {p.missing ? null : <ProfitBoard data={d} p={p} days={inside(d.days, p)} before={p.prev ? inside(d.days, p.prev) : null} chart={around(d.days, p)} saved={costs()} />}
      <Updated when={d.updated} sources={d.sources} />
    </div>
  );
}
