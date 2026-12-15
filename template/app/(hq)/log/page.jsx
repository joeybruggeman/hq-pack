import { logLines, fmtDate } from "@/lib/hq";
import { PageHead, Empty } from "@/components/ui";

export const metadata = { title: "Log" };

export default function Log() {
  const lines = logLines();
  return (
    <div className="stack">
      <PageHead title="Log" sub="What you kept and rejected, and why. Claude reads the last 30 lines before every task, so it learns what you like." />
      {lines.length ? (
        <section className="panel flush">
          <table className="table">
            <thead>
              <tr><th>Date</th><th>What kind</th><th>You</th><th>What</th><th>Why</th></tr>
            </thead>
            <tbody>
              {lines.map((l, i) => (
                <tr key={i}>
                  <td className="nowrap">{fmtDate(l.date)}</td>
                  <td>{l.who}</td>
                  <td><span className={`pill v-${/reject|wipe/.test(l.verdict) ? "no" : "yes"}`}>{l.verdict}</span></td>
                  <td><b>{l.what}</b></td>
                  <td className="muted">{l.why}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <Empty icon="list" title="Nothing decided yet">When you keep or reject something Claude made, it lands here with your reason.</Empty>
      )}
    </div>
  );
}
