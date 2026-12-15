import { brand } from "@/lib/hq";
import { navSections } from "@/lib/nav";
import { Shell } from "@/components/Shell";

// Every page reads the files when it opens.
export const dynamic = "force-dynamic";

export default function HqLayout({ children }) {
  const b = brand();
  return (
    <Shell groups={navSections()} brand={{ name: b.name, logo: b.logo, website: b.website }}>
      {children}
    </Shell>
  );
}
