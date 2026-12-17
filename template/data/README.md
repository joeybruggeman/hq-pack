# data/

Snapshots Claude writes for the HQ app. Never edit by hand: ask Claude.

- `numbers.json`: shop and ad numbers, through Claude's official Shopify and Meta connectors (skill `hq-numbers`).
  Refreshed once a day.
- `profit.json`: sales, VAT, units and ad spend per day. `costs.json`: what things cost the owner (from the Profit page or
  the chat). The app calculates the profit from the two (skill `hq-numbers`).
- `own-pages.json` and `own-<page>.json`: pages built for this owner only (skill `hq-build`).
- `pages.json`: landing page performance: Shopify sessions, orders and revenue per page and per creative code
  (from the UTMs), next to Meta spend (skill `hq-numbers`).
- `creatives.json`: the creative library: every ad creative with its code, tags, Drive link, preview and how it ran
  on Meta (skill `hq-creatives`). Previews live in `public/files/creatives/`.
- `moments.json`: the moment bank: when buyers need the product, in their own words, from reviews (skill `hq-moments`).
- `conventions.json`: the naming rules: brand code, products, angles, formats, hooks, and the pages ads point to.
  Every ad name and ad link is built from these (skill `hq-creatives`).
