# Changelog

## 1.1.0 (December 2026)

The HQ is now an app, not a page:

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
