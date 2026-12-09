// The sidebar: fixed sections, plus one section per teammate. Hiring someone adds their section.
import { BRAND_TABS, teammates, needsYou, workFiles, withDecisions, requests } from "@/lib/hq";

export function navSections(state) {
  const work = withDecisions(workFiles(), state);
  const openNeeds = needsYou(state).filter((n) => !n.done).length;
  const waitingWork = work.filter((w) => w.waiting);
  const newRequests = requests(state).filter((r) => r.status === "new").length;

  const people = teammates().map((p) => ({
    key: `t-${p.slug}`,
    label: p.name,
    sub: p.title,
    icon: p.icon,
    person: true,
    href: `/t/${p.slug}`,
    match: [`/t/${p.slug}`, `/w/${p.slug}/`],
    badge: waitingWork.filter((w) => w.who === p.slug).length,
    tabs: [
      { href: `/t/${p.slug}`, label: "Overview", exact: true },
      ...p.tabs.map((t) => ({ href: `/t/${p.slug}/${t.key}`, label: t.label })),
      { href: `/t/${p.slug}/card`, label: "Card" },
    ],
  }));

  return {
    top: [
      {
        key: "today",
        label: "Today",
        icon: "sun",
        href: "/",
        match: ["/needs-you", "/requests"],
        exact: true,
        badge: openNeeds + waitingWork.length,
        tabs: [
          { href: "/", label: "Overview", exact: true },
          { href: "/needs-you", label: "Needs you", badge: openNeeds },
          { href: "/requests", label: "Requests", badge: newRequests },
        ],
      },
      {
        key: "brand",
        label: "Brand",
        icon: "palette",
        href: "/brand/business",
        match: ["/brand"],
        tabs: BRAND_TABS.map((t) => ({ href: `/brand/${t.key}`, label: t.label })),
      },
    ],
    people,
    bottom: [
      {
        key: "library",
        label: "Library",
        icon: "folder",
        href: "/library",
        match: ["/library", "/w/"],
        tabs: [
          { href: "/library", label: "All work", exact: true },
          { href: "/library/files", label: "Images" },
        ],
      },
      { key: "log", label: "Log", icon: "list", href: "/log", match: ["/log"], tabs: [] },
      {
        key: "team",
        label: "Team",
        icon: "users",
        href: "/team",
        match: ["/team"],
        tabs: [
          { href: "/team", label: "People", exact: true },
          { href: "/team/hire", label: "Hire" },
        ],
      },
    ],
  };
}
