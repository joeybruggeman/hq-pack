import { brand } from "@/lib/hq";

export default async function Login({ searchParams }) {
  const b = brand();
  const sp = await searchParams;
  return (
    <div className="login">
      <h1>{b.name} HQ</h1>
      <form method="post" action="/api/login">
        <input type="password" name="password" placeholder="Password" autoFocus required aria-label="Password" />
        {sp?.wrong ? <p className="wrong">That password is not right.</p> : null}
        <button className="btn" type="submit">Open HQ</button>
      </form>
    </div>
  );
}
