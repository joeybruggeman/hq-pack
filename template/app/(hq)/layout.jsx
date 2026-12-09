import { brand } from "@/lib/hq";
import { hqState } from "@/lib/db";
import { navSections } from "@/lib/nav";
import { Shell } from "@/components/Shell";

// Every page reads the files and the latest clicks when it opens.
export const dynamic = "force-dynamic";

export default async function HqLayout({ children }) {
  const state = await hqState();
  const b = brand();
  return (
    <Shell nav={navSections(state)} brand={{ name: b.name, logo: b.logo, website: b.website }} dbOn={state.on && !state.error}>
      {children}
    </Shell>
  );
}
