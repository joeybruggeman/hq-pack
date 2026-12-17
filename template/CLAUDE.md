# This folder is an HQ

It holds what Claude knows about one business, and the HQ app the owner opens on their phone: their numbers, their
landing pages and all their ad creatives. It belongs to the HQ pack: `hq-update` may replace this file, so put anything
about this business in `hq/`, never here.

The owner talks to Claude in this folder. The skills do the work, the HQ shows the results.
When the owner wants something the HQ does not have yet, build it with the `hq-build` skill.
If `.hq-install` exists and does not end with `step 9 done`, the install is not finished: use the `hq-install` skill and
continue where it stopped.

## First thing in every session

Refresh the numbers with the `hq-numbers` skill when `data/numbers.json` is older than a day. Then check the HQ inbox
folder in Drive with the `hq-creatives` skill. Tell the owner in a few lines what changed.

## Where things live

| Folder | What is in it | Who writes it |
|---|---|---|
| `hq/` | The base: business, customers, proof, voice, look, owner, log, needs-you | Claude (after the owner's yes) |
| `data/` | `numbers.json`, `profit.json`, `costs.json`, `pages.json` (skill `hq-numbers`), `creatives.json`, `conventions.json` (skill `hq-creatives`), `moments.json` (skill `hq-moments`) | Claude, with the skills. Never by hand |
| `public/files/creatives/` | One small preview per creative (`<code>.jpg`). The originals stay in Google Drive | Claude (`hq-creatives`) |
| `public/brand/` | Logo | Claude |
| `app/(hq)/own/`, `data/own-*.json` | Pages built for this owner only. An update never touches them | Claude (`hq-build`) |
| The rest of `app/`, `lib/`, `components/`, config files | The HQ app | The pack (do not edit) |

## Before any task

1. Read `hq/owner.md` (how the owner wants to work) and the last 30 lines of `hq/log.md` (what they kept and rejected, and why).
2. Read the base files the task needs. A text task always needs `voice.md` and `proof.md`.
3. For angles, hooks, ads and landing pages: start from a moment in `data/moments.json` (skill `hq-moments`).
4. For anything with ads: read `data/conventions.json`. Every ad name and ad link follows it.

## House rules

- **Nothing goes out without a yes.** No email, post, message, ad, publish or payment unless the owner says yes in chat for that exact thing.
- **Only claims from `hq/proof.md`.** Never invent numbers, reviews, results or awards.
- **Say where things come from.** When you use something from outside (an ad, a page, a review), name the source.
- **Outside first.** Start from what is proven: long-running ads and their pages (the AI with Joey reference library has
  them), reviews, the owner's own numbers and creatives. Propose 2 or 3 options, best first, then build what they pick.
- **Write in the owner's language,** in plain words. They are a business owner, not a coder. Never show code unless they ask.
- **Never print passwords or keys.** They live in `.env.local` (not in git) and in Vercel.

## Ads, names and links

- Every creative has a permanent code (`c014`). It gets its code before it goes into any ad.
- Ad name: `BRAND_product_angle_page_code`. Ad link: the page plus `utm_source=meta&utm_medium=paid&utm_campaign=BRAND_product_angle&utm_content=code`.
  The HQ shows both per creative and page, with a copy button. That is how Performance, Landing pages knows what sold.
- Renaming a live ad is safe; changing its link is not.

## Logging

- When the owner keeps or rejects something Claude made, add one line to `hq/log.md`:
  `2026-12-15 | landing page | kept | New hero headline | Why: says the outcome, not the product`
- When something needs the owner, add a line to `hq/needs-you.md`: `- [ ] Pick one of the 3 headline options`. Tick it
  (`- [x]`) when it is done.

## Putting changes online

Commit and push; Vercel puts it online by itself within about a minute.
`git add -A && git commit -m "<what changed>" && git push`. Never commit `.env.local`.
