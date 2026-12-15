---
name: hq-numbers
description: Fills and refreshes the numbers in an owner's HQ through Claude's official connectors (Shopify, Meta Ads), never with pasted keys. Numbers (data/numbers.json) are shop sales and Meta ads; landing pages (data/pages.json) are visits, orders and revenue per page and per creative code, read from the UTMs in the ad links, next to Meta spend. Also connects the shop and ads the first time. TRIGGER when the owner says "connect my shop", "connect my ads", "refresh my numbers", "how are my landing pages doing", during hq-install, at the start of a session when data/numbers.json is older than a day, or from the daily scheduled refresh.
---

# Numbers and landing pages

The HQ website cannot call Claude's connectors itself. You read the data through the connectors and write a snapshot into `data/`; a push puts it online. Read-only, always: never change anything in the shop or the ad account here.

## 1. Connect (first time only)

- **Shop (Shopify):** check the official Shopify connector is there (its `store_info` tool). If not: "In the Claude app: Settings, Connectors, find **Shopify**, click Connect and sign in to your store. Tell me when it says connected." Then call `store_info` and check the store name matches `hq/business.md`. Another shop system: use its official connector if Claude has one; otherwise skip the shop numbers and say so in one line.
- **Ads (Meta):** check the official Meta Ads connector (its `ads_get_ad_accounts` tool). If not: "Settings, Connectors, **Meta Ads**, Connect, log in with Facebook and approve." Then list their ad accounts and ask which one is this business (if there is more than one). Write it in `hq/business.md` frontmatter as `meta_ad_account: <id>`.
- No pasted keys, no developer apps. If the owner does not run Meta ads, skip it.

## 2. Numbers (daily)

Shop, through the Shopify connector's read-only GraphQL tool (ShopifyQL keeps the answer small; never pull order by order):

- per day, last 28 days: `FROM sales SHOW orders, total_sales GROUP BY day SINCE -28d UNTIL today ORDER BY day`
- new or returning: `FROM sales SHOW orders, net_sales GROUP BY new_or_returning_customer SINCE -28d UNTIL today`

Ads, through the Meta Ads connector (`ads_get_ad_entities`, account from `meta_ad_account`):

- `level: ad_account`, fields `amount_spent, omni_purchase, omni_purchase_values`, `date_preset: last_28d`, `time_increment: "7"`: the weeks;
- `level: ad`, fields `name, amount_spent, omni_purchase`, `date_preset: last_7d`, `sort: amount_spent_descending`, `limit: 6`: where the money went.

Write `data/numbers.json`:

```json
{
  "updated": "2026-12-09T07:00",
  "currency": "EUR",
  "sources": { "shop": "Shopify, official connector (read-only)", "ads": "Meta ads, official connector (read-only)" },
  "shop": { "days": [{ "date": "2026-12-08", "orders": 7, "sales": 708.8 }], "customers28d": { "new": 520, "returning": 91 }, "note": "Sales include VAT, as Shopify reports them." },
  "ads": { "account": "<name>", "weeks": [{ "from": "2026-12-02", "to": "2026-12-08", "spend": 2808.33, "purchases": 46, "value": 3930.65 }],
           "topAds": { "window": "last 7 days", "items": [{ "name": "<ad name>", "spend": 580.77, "purchases": 16 }] } },
  "notes": [{ "text": "One plain sentence about what changed and why it matters.", "source": "Shopify" }]
}
```

`notes`: 3 to 5 sentences the owner would want to hear from a sharp chief of staff: what moved, the biggest cost, the best and worst ad, anything odd (a day with bulk orders, a drop after a sale). Only from these numbers. Cost per order is ad spend divided by **shop** orders, never Meta's own purchase count. Leave out `ads` when there are no ads.

## 3. Landing pages (daily, with the numbers)

Which pages sell, and which creatives on them. It works because every ad link carries the UTMs from the naming rules
(`utm_content` = the creative code; see the hq-creatives skill).

Shop, through the Shopify connector's read-only GraphQL tool:

- visits per page and creative, last 30 days, in 7-day slices (ShopifyQL returns at most 1000 rows):
  `FROM sessions SHOW sessions GROUP BY landing_page_path, utm_content SINCE -7d UNTIL today` (then -14d to -7d, and so on).
  If sessions are not allowed for this shop, leave them out and say so in one line; orders still work.
- orders per page and creative: `orders(query: "created_at:>=<date>")` with
  `customerJourneySummary { lastVisit { landingPage utmParameters { content campaign source } } }` and the order total,
  paged until done. Count per landing page path (without the query string) and per `utm_content`.

Ads, through the Meta Ads connector: per ad, last 30 days, `amount_spent` and `inline_link_clicks` with the ad's link;
add the spend to the page of that link.

Write `data/pages.json`:

```json
{
  "updated": "2026-12-15T07:00", "window": "Last 30 days", "currency": "EUR",
  "sources": "Shopify and Meta ads, official connectors (read-only)",
  "items": [{ "path": "/pages/kids-mess", "name": "Kids mess page", "url": "https://shop.com/pages/kids-mess",
              "sessions": 1820, "orders": 41, "revenue": 1302.5, "spend": 640.2, "clicks": 2210,
              "creatives": [{ "code": "c014", "sessions": 610, "orders": 17 }] }]
}
```

Page names come from `data/conventions.json` (pages) when the path matches; otherwise use the path. Only pages with ad
traffic or orders from ads. Then update `perf.sessions` and `perf.orders` per creative in `data/creatives.json`.
Add one note to `data/numbers.json` about the best and the weakest page when there is something worth saying.

## 4. Put it online

`git add data && git commit -m "Numbers <date>" && git push`. Tell the owner in at most 3 lines what changed (the first note is usually enough).

## 5. Keep it fresh

After the first run, offer once: "Shall I refresh your numbers every morning at 7?" On yes, create a scheduled task in the Claude app (in this HQ folder) with the prompt: "Use the hq-numbers skill: refresh the numbers and the landing pages, then the hq-creatives skill: pick up new files in the HQ inbox and new ads, then push." Claude also refreshes at the start of a session when `data/numbers.json` is older than a day.
