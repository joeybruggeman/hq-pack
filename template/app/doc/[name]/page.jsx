import Link from "next/link";
import { notFound } from "next/navigation";
import { BASE_FILES, baseFile, renderMd } from "@/lib/hq";

export const dynamicParams = false;
export function generateStaticParams() {
  return BASE_FILES.map((f) => ({ name: f.key }));
}

export default async function Doc({ params }) {
  const { name } = await params;
  const meta = BASE_FILES.find((f) => f.key === name);
  if (!meta) notFound();
  const { content } = baseFile(name);
  const html = renderMd(content);
  return (
    <article className="doc">
      <Link href="/" className="back">Back to HQ</Link>
      {/^\s*<h1/.test(html) ? null : <h1>{meta.label}</h1>}
      <div className="md" dangerouslySetInnerHTML={{ __html: html }} />
      <p className="empty" style={{ marginTop: 32 }}>To change this, ask your Chief of staff.</p>
    </article>
  );
}
