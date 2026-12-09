---
name: hq-numbers
description: Fills and refreshes the two live parts of an owner's HQ. Numbers (data/numbers.json) are their own shop sales and Meta ads, read through Claude's official connectors (Shopify, Meta Ads), never with pasted keys. Market (data/market.json) is what is proven in their market: competitors, the ads they keep running, their pages and their reviews. Also connects the shop and ads the first time. TRIGGER when the owner says "connect my shop", "connect my ads", "refresh my numbers", "research my market", during hq-install, at the start of a Chief of staff session when data/numbers.json is older than a day, or from the daily scheduled refresh.
---

# Numbers and market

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

## 3. Market (during the install, then weekly)

Only sources every owner has: the official Meta Ads connector's `ads_library_search`, public pages (browser or web scraping), public reviews. Run it as a background subagent when you can, so the owner is not waiting.

1. **Competitors (5 to 7):** from `hq/business.md`, the owner's answer about competitors, and a search. Include the closest ones in their country and language, plus the clearest proven models abroad.
2. **Their ads:** for each, find the page id (`ads_library_search` with the brand name), then its active ads (`page_ids`, `ad_active_status: ACTIVE`). Days running = today minus `ad_delivery_start_time`. Keep the 3 longest-running per brand, with headline, snapshot link and landing page. A keyword search alone shows the newest ads first, so always go through the page.
3. **Their pages:** for the 3 or 4 most relevant, open the main product page, note the pattern in at most 4 short bullets (first screen, offer, proof, guarantee) and save a phone screenshot to `public/files/market/<slug>.png`.
4. **Their reviews:** for 2 or 3 competitors, what buyers praise and complain about, 4 to 6 themes each, one short real quote per theme with its source.
5. **Takeaways:** 3 to 5 concrete lines for this owner, each with its source ("Brand X has pointed one ad at its comparison page for 1,267 days; you have no comparison page").

Write `data/market.json`:

```json
{
  "updated": "2026-12-09",
  "sources": "one line",
  "takeaways": [{ "text": "...", "source": "..." }],
  "competitors": [{ "name": "", "slug": "", "website": "", "what": "", "why": "", "activeAds": 0, "image": "/files/market/<slug>.png",
                    "pagePattern": ["..."], "ads": [{ "started": "YYYY-MM-DD", "days": 0, "headline": "", "snapshot": "", "landing": "" }] }],
  "reviews": [{ "brand": "", "source": "", "praise": [{ "theme": "", "quote": "" }], "complaints": [{ "theme": "", "quote": "" }] }]
}
```

Only facts you saw. Unknown stays 0 or empty.

## 4. Put it online

`git add data public/files/market && git commit -m "Numbers <date>" && git push`. Tell the owner in at most 3 lines what changed (the first note is usually enough).

## 5. Keep it fresh

After the first run, offer once: "Shall I refresh your numbers every morning at 7?" On yes, create a scheduled task in the Claude app (in this HQ folder) with the prompt: "Use the hq-numbers skill: refresh the numbers, and the market when it is older than 7 days, then push." The Chief of staff also refreshes at the start of a session when `data/numbers.json` is older than a day.
