# data/

Snapshots Claude writes for the HQ app. Never edit by hand: ask Claude.

- `numbers.json`: shop and ad numbers, through Claude's official Shopify and Meta connectors (skill `hq-numbers`).
  Refreshed once a day.
- `pages.json`: landing page performance: Shopify sessions, orders and revenue per page and per creative code
  (from the UTMs), next to Meta spend (skill `hq-numbers`).
- `creatives.json`: the creative library: every ad creative with its code, tags, Drive link, preview and how it ran
  on Meta (skill `hq-creatives`). Previews live in `public/files/creatives/`.
- `conventions.json`: the naming rules: brand code, products, angles, formats, hooks, and the pages ads point to.
  Every ad name and ad link is built from these (skill `hq-creatives`).
