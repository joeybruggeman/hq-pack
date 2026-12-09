import { brand } from "@/lib/hq";

export const dynamic = "force-dynamic";

export default async function Login({ searchParams }) {
  const b = brand();
  const sp = await searchParams;
  return (
    <div className="login">
      <div className="side-brand" style={{ justifyContent: "center" }}>
        {b.logo ? <img src={b.logo} alt={b.name} /> : <span className="wordmark">{b.name}</span>}
        <span className="hqtag">HQ</span>
      </div>
      <form method="post" action="/api/login">
        <input type="password" name="password" placeholder="Password" autoFocus required aria-label="Password" />
        {sp?.wrong ? <p className="wrong">That password is not right.</p> : null}
        <button className="btn" type="submit">Open HQ</button>
      </form>
    </div>
  );
}
