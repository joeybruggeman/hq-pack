import Link from "next/link";
export default function NotFound() {
  return (
    <div className="login">
      <h1>Not here</h1>
      <p className="muted" style={{ marginTop: 12 }}>This page does not exist (yet). <Link href="/">Back to your HQ</Link></p>
    </div>
  );
}
