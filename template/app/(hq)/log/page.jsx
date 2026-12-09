import { hqState } from "@/lib/db";
import { logLines, fmtDate } from "@/lib/hq";
import { PageHead, Empty } from "@/components/ui";

export const metadata = { title: "Log" };

export default async function Log() {
  const state = await hqState();
  const lines = logLines(state);
  return (
    <div className="stack">
      <PageHead title="Log" sub="What you kept and rejected, and why. Your team reads the last 30 lines before every task, so they learn what you like." />
      {lines.length ? (
        <section className="panel flush">
          <table className="table">
            <thead>
              <tr><th>Date</th><th>Who made it</th><th>You</th><th>What</th><th>Why</th></tr>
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
        <Empty icon="list" title="Nothing decided yet">When you keep, pick or wipe something, it lands here with your reason.</Empty>
      )}
    </div>
  );
}
