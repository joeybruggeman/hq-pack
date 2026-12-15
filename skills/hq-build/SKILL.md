---
name: hq-build
description: Builds an extra page or tool inside an owner's own HQ, on top of what the pack gives everyone: a creators list, stock, a content calendar, wholesale leads, customer questions, an event plan, whatever their business needs. Starts from the job, not from a feature list, keeps the first version small, and puts it where a pack update never touches it. TRIGGER when the owner says "add a page to my HQ", "build me a tool for...", "can my HQ also show...", "I want to keep track of... in my HQ", or wants to change or remove a page that was built this way.
---

# Build something of their own in the HQ

The pack gives every owner the same base. This skill adds what only this business needs.

## 1. Understand the job (at most 3 questions, one at a time)

Read `hq/business.md` and `hq/owner.md` first and skip what you already know.

1. What do you do by hand now, and how often? (Ask for a real example: the last time they did it.)
2. Where does the information live today? (Shopify, Meta, Drive, a spreadsheet, Notion, their inbox, their head.)
3. What do you want to see or decide when you open the page?

Then say back in at most 4 lines: what the page shows, where the information comes from, how it stays fresh, and what it
will not do yet. Get a yes before you build.

**Be honest about what an HQ can do.** It is a private website that shows files Claude writes. So:

- Good fit: lists, overviews, plans, calendars, checklists, calculators, anything Claude can read through an official connector.
- The owner changes things by telling Claude, or with fields on the page and a "Copy for Claude" button (see
  `components/ProfitBoard.jsx`). The page cannot save by itself.
- Not a fit: something other people must log in to or send forms to (creators, staff, customers), or that must react
  within seconds. Say so plainly: that needs its own app with a database. Offer the version that does fit.
- **No personal data of customers** in the files (names, emails, phone numbers, addresses). Business contacts the owner
  works with (creators, shops) are fine when the owner asks for it: the HQ is private, behind their password.

## 2. Build it small

Pick a short slug (`creators`, `stock`). Only these files, so a pack update never touches them:

| File | What |
|---|---|
| `data/own-pages.json` | the menu: `{ "items": [{ "slug": "creators", "label": "Creators", "icon": "users", "tint": "lilac", "about": "One line: what it is for", "refresh": "How Claude refreshes it, in one or two sentences" }] }` |
| `data/own-<slug>.json` | the information the page shows |
| `app/(hq)/own/<slug>/page.jsx` | the page. Parts only this page needs go in the same folder |

Icons: the names in `components/Icon.jsx`. Tints: `blue`, `butter`, `mint`, `tomato`, `lilac`, `grey`.
Never change other files in `app/`, `components/` or `lib/`: the next update replaces them.

```jsx
import { ownData } from "@/lib/data";
import { PageHead, Empty } from "@/components/ui";

export const metadata = { title: "Creators" };

export default function Creators() {
  const d = ownData("creators");
  return (
    <div className="stack">
      <PageHead title="Creators" sub="Who makes what for us, and what we wait for." />
      {d?.items?.length ? <section className="panel">...</section> : <Empty icon="users" title="Nobody yet">Tell Claude: “add a creator”.</Empty>}
    </div>
  );
}
```

Use the HQ's own pieces so it looks like the rest: `PageHead`, `Empty`, `Chip`, `Status` (`components/ui.jsx`), `Copy`,
`Bars`, and the classes in `app/globals.css` (`stack`, `panel`, `panel-head`, `stats` with `stat`, `cols`, `table`).
One thing to look at first, the rest below it. It must work on a phone. Every empty state says what to tell Claude.

## 3. Fill it with their real information

Read it through the official connector or from the file they give you. Never invent rows to make the page look full: an
empty page with a clear first step is better. Say where each number comes from.

## 4. Check and put it online

1. `npm run build`. Fix what fails.
2. Open the page in the browser (`npm run dev`, then http://localhost:3333/own/<slug>) on desktop and phone width, and look at it.
3. `git add -A && git commit -m "New page: <label>" && git push`, wait a minute, check it is online.
4. Show the owner, ask: "What is the first thing you would change?" Change that one thing.

## 5. Keep it fresh

Write how to refresh it in `refresh` in `data/own-pages.json`. The daily refresh (`hq-numbers`) reads that and does it.
When the owner tells you something for this page in any later session ("Anna sent her video"), change `data/own-<slug>.json` and push.

To remove a page: after a yes, take it out of `data/own-pages.json` and delete its folder. Keep the data file unless they
want it gone too.
