import { profitData, costs } from "@/lib/data";
import { PageHead, Empty } from "@/components/ui";
import { ProfitBoard } from "@/components/ProfitBoard";
import { Updated } from "@/components/numbers";

export const metadata = { title: "Profit" };

export default function Profit() {
  const d = profitData();
  if (!d?.days?.length) {
    return (
      <div className="stack">
        <PageHead title="Profit" sub="What is left after VAT, products, shipping, fees and ads." />
        <Empty icon="chart" title="No numbers yet">Tell Claude: “show my real profit”. It reads your sales and ad spend, then this page asks what things cost you.</Empty>
      </div>
    );
  }
  return (
    <div className="stack">
      <PageHead title="Profit" sub={`What is left after VAT, products, shipping, fees and ads.${d.without?.length ? ` Without ${d.without.join(", ")}.` : ""}`} />
      <ProfitBoard data={d} saved={costs()} />
      <Updated when={d.updated} sources={d.sources} />
    </div>
  );
}
