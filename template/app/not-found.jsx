import Link from "next/link";
export default function NotFound() {
  return (
    <div className="doc">
      <h1>Not here</h1>
      <p className="empty" style={{ marginTop: 12 }}>This page does not exist (yet). <Link href="/">Back to HQ</Link></p>
    </div>
  );
}
