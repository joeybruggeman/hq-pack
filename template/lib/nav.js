// The sidebar. Groups like Stilo HQ: each section has its own tint for the icon circle.
import { BRAND_TABS, needsYou } from "@/lib/hq";
import { creatives, ownPages } from "@/lib/data";

export const LIBRARY = "https://library.aiwithjoey.com";

export function navSections() {
  const open = needsYou().filter((n) => !n.done).length;
  const never = (creatives()?.items || []).filter((c) => c.status === "never").length;
  // Pages the owner had built on top of the pack (skill hq-build). An update never touches them.
  const own = ownPages().map((p) => ({ key: `own-${p.slug}`, label: p.label, icon: p.icon || "star", tint: p.tint || "mint", href: `/own/${p.slug}`, match: [`/own/${p.slug}`], tabs: [] }));
  return [
    {
      label: "Run",
      items: [
        { key: "today", label: "Today", icon: "sun", tint: "butter", href: "/", exact: true, badge: open, tabs: [] },
        {
          key: "numbers", label: "Performance", icon: "chart", tint: "blue", href: "/numbers",
          tabs: [
            { href: "/numbers", label: "Shop", exact: true },
            { href: "/numbers/profit", label: "Profit" },
            { href: "/numbers/ads", label: "Ads" },
            { href: "/numbers/pages", label: "Landing pages" },
          ],
        },
      ],
    },
    {
      label: "Make",
      items: [
        {
          key: "creatives", label: "Creatives", icon: "image", tint: "mint", href: "/creatives", badge: never, badgeTitle: "never used in an ad",
          tabs: [
            { href: "/creatives", label: "Library", exact: true },
            { href: "/creatives/naming", label: "Names and links" },
          ],
        },
      ],
    },
    ...(own.length ? [{ label: "Yours", items: own }] : []),
    {
      label: "Know",
      items: [
        { key: "brand", label: "Brand book", icon: "palette", tint: "lilac", href: "/brand/business", match: ["/brand"], tabs: BRAND_TABS.map((t) => ({ href: `/brand/${t.key}`, label: t.label })) },
        { key: "log", label: "Log", icon: "list", tint: "grey", href: "/log", tabs: [] },
      ],
    },
    {
      label: "AI with Joey",
      items: [
        { key: "library", label: "Reference library", icon: "search", tint: "tomato", href: LIBRARY, external: true, tabs: [] },
        { key: "skills", label: "Your skills", icon: "star", tint: "tomato", href: `${LIBRARY}/skills`, external: true, tabs: [] },
      ],
    },
  ];
}
