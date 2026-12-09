# Changelog

## 1.0.1 (December 2026)

Fixes from the first real install test:

- `vercel.json` tells Vercel the HQ is a Next.js site (without it every page failed).
- The install sets the commit identity to the GitHub account, so Vercel does not block automatic deploys.
- Shops that block downloads are read through the browser; Shopify products and prices come from `/products.json`.
- After a push, check the live HQ after about a minute.

## 1.0.0 (December 2026)

- First version: base files, home screen behind a password, Chief of staff, role library of 9 roles, skills hq-install, hq-hire and hq-update.
