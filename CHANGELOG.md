# Changelog

## 2.5.0 (December 2026)

- **Moment bank** in your Brand book: the moments when people need your product, in their own words, from all your reviews. Tell Claude "build my moment bank", then "write 10 angles from my moments".
- Notifications on your phone: yesterday's sales, orders and ad spend, after the daily refresh. Tell Claude "set up notifications for my HQ", then turn them on from Today (open your HQ from the home screen).

## 2.4.2 (December 2026)

- The Look page in the Brand book opens again, with your colours, your logo and your own fonts.
- Your logo shows on the login page.

## 2.4.1 (December 2026)

- More than one Shopify store? The install can switch to the right one.
- More than one brand in one Meta ad account? Give the word that is in your campaign names, and only those ads count.

## 2.4.0 (December 2026)

- **From visit to order** on Performance: how many visits added to cart, reached the checkout and finished it, like in Shopify.
- Point at a bar in any chart (or tap it) to see the number of that day.
- Connecting Meta no longer lists all your ad accounts, it only asks about the one that matches.
- After this update, tell Claude "refresh my numbers" once, so it reads the checkout steps of the last 90 days.

## 2.3.0 (December 2026)

- **Conversion rate and visits** on Performance, next to sales, orders, ad spend and cost per order. With a chart per day.
- Big amounts fit in their box on a phone.
- The install first checks if you already have GitHub and Vercel, and skips what is there.
- The install never loads numbers from another store than the one it is made for.
- After this update, tell Claude "refresh my numbers" once, so it reads the visits of the last 90 days.

## 2.2.0 (December 2026)

- **Date filter** on Today and on every Performance page: Today, Yesterday, 7, 14 or 30 days, Max (90 days) or your own dates.
  The tiles compare with the same number of days before.
- **Numbers is now called Performance** in the menu.
- Ads show a row per day up to two weeks, and a row per week after that.
- After this update, tell Claude "refresh my numbers" once. Until then the filter only has the 28 days that were loaded before.

## 2.1.2 (December 2026)

- On a wide screen the pages are now in the middle instead of on the left.
- The 7 day numbers and the chart leave out the day that was not over yet when Claude loaded them, so they no longer look too low.

## 2.1.1 (December 2026)

- The Profit page now includes yesterday. It stopped one day too early, and older weeks could miss a day.
- The link CTR on a creative shows the right percentage.

## 2.1.0 (December 2026)

- **Profit:** a page under Numbers with what is really left per day and per order, after VAT, products, shipping, fees and
  ads, and the most you can pay in ads for one order. Product costs come from Shopify; the page asks for what is missing and shows the
  effect at once. One click copies your costs as a message for Claude, who saves them.
- **Your own pages:** the new skill `hq-build` adds whatever your business needs ("add a page to my HQ for..."). They
  get their own place in the menu, and an update never touches them.
- `hq-creatives` keeps the codes your ads already have, so old and new numbers never mix.

## 2.0.0 (15 Dec 2026)

- The creative library is the heart of the HQ: every ad creative from Google Drive with a permanent code (c001), tags
  (product, angle, format, hook), a preview, a link to the original, and the Meta ads it ran in with spend and results.
  Files stay in Drive; new ones go in an HQ inbox folder.
- Naming rules: every ad gets a name (`BRAND_product_angle_page_code`) and a link with UTMs, ready to copy per creative
  and page. Numbers, Landing pages shows visits, orders and revenue per page and per creative, next to Meta spend.
- One fixed look for every HQ (the Stilo HQ look). The owner's own branding can come later, after a brand scan.
- Gone: teammates and hiring, Market (proven ads and pages are in the AI with Joey reference library now), and the
  buttons database. Fewer accounts on day one: GitHub and Vercel only.
- New skill `hq-creatives`; `hq-numbers` adds landing pages; `hq-hire` is removed.

## 1.1.0 (December 2026)

The HQ is now an app, not a page, and it opens on what the owner did not know:

- **Numbers:** Today and a Numbers section show their own sales, orders, ad spend and cost per order, with what changed. Read through Claude's official Shopify and Meta Ads connectors (no pasted keys), written to `data/numbers.json` by the new `hq-numbers` skill, refreshed daily.
- **Market:** competitors, their longest-running ads (from the Meta Ad Library), their pages and their reviews, with takeaways. Researched in the background during the install.
- Brand moves to the back as "Brand book": it is what the team knows, not what the owner needs to read.

- Sidebar with Today, Brand, one section per teammate, Library, Log and Team. Hiring someone adds their section, with their own tabs (from `tabs:` on the role or card).
- Buttons: tick "Needs you", pick an option or keep or wipe a piece of work (with a reason), send a request to the team, ask to hire someone. Works on the phone.
- A small database (Neon, free) stores the clicks. `npm run sync` writes them into the files: work status, `hq/log.md`, `hq/needs-you.md` and the new `hq/inbox.md`. The Chief of staff runs it at the start of every session.
- Work files get `kind:` (which tab) and proposals end with `## Options`, which the HQ turns into buttons. The first image is the card's cover.
- Without a database the HQ still works, read-only, and says "Buttons off".

## 1.0.1 (December 2026)

Fixes from the first real install test:

- `vercel.json` tells Vercel the HQ is a Next.js site (without it every page failed).
- The install sets the commit identity to the GitHub account, so Vercel does not block automatic deploys.
- Shops that block downloads are read through the browser; Shopify products and prices come from `/products.json`.
- After a push, check the live HQ after about a minute.

## 1.0.0 (December 2026)

- First version: base files, home screen behind a password, Chief of staff, role library of 9 roles, skills hq-install, hq-hire and hq-update.
