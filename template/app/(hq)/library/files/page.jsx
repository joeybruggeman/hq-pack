import Link from "next/link";
import { workFiles, fmtDate } from "@/lib/hq";
import { PageHead, Empty } from "@/components/ui";

export const metadata = { title: "Images" };

export default function Files() {
  const imgs = workFiles().flatMap((w) => w.images.map((i) => ({ ...i, w })));
  return (
    <div className="stack">
      <PageHead title="Images" sub="Every image your team made or used, with the work it belongs to." />
      {imgs.length ? (
        <div className="imggrid">
          {imgs.map((i, n) => (
            <Link key={n} href={`/w/${i.w.id}`} className="imgcard">
              <img src={i.src} alt={i.alt} loading="lazy" />
              <span><b>{i.alt || i.w.title}</b><small>{i.w.by} · {fmtDate(i.w.date)}</small></span>
            </Link>
          ))}
        </div>
      ) : (
        <Empty icon="image" title="No images yet">Screenshots, statics and designs from your team show up here.</Empty>
      )}
    </div>
  );
}
