import { hqState } from "@/lib/db";
import { roles, team, brand } from "@/lib/hq";
import { PageHead } from "@/components/ui";
import { Submit } from "@/components/Submit";
import { Icon } from "@/components/Icon";
import { ask } from "@/app/actions";

export const metadata = { title: "Hire" };

export default async function Hire() {
  const state = await hqState();
  const dbOn = state.on && !state.error;
  const b = brand();
  const hired = new Set(team().map((p) => p.role));
  const list = roles().filter((r) => !hired.has(r.role));
  const fit = (r) => !b.type || !r.fits.length || r.fits.includes(b.type) || b.type === "both";
  const sorted = [...list.filter(fit), ...list.filter((r) => !fit(r))];
  return (
    <div className="stack">
      <PageHead title="Hire someone" sub="Every teammate is a Claude session with a name and one area. Hiring adds their own section to this HQ. Your Chief of staff does the hiring." />
      <div className="roles">
        {sorted.map((r) => (
          <form key={r.role} action={ask} className="rcard">
            <input type="hidden" name="for" value="" />
            <input type="hidden" name="note" value={`Hire a ${r.title.toLowerCase()} teammate${r.suggestedName ? ` (suggested name: ${r.suggestedName})` : ""}.`} />
            <div className="rtop">
              <span className="ricon"><Icon name={{ website: "globe", ads: "megaphone", content: "pen", research: "search", support: "chat", video: "film", email: "mail", creators: "users", leads: "target" }[r.role] || "user"} /></span>
              <div>
                <b>{r.title}</b>
                <span className="eyebrow">Suggested name: {r.suggestedName}</span>
              </div>
            </div>
            <p>{r.mission}</p>
            {r.tabs.length ? <div className="chips">{r.tabs.map((t) => <span key={t} className="chip">{t}</span>)}</div> : null}
            <Submit className="btn ghost sm" disabled={!dbOn}>Ask to hire {r.suggestedName}</Submit>
          </form>
        ))}
      </div>
    </div>
  );
}
