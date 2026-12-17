---
name: hq-numbers
description: Fills and refreshes the numbers in an owner's HQ through Claude's official connectors (Shopify, Meta Ads), never with pasted keys. Numbers (data/numbers.json) are shop sales and Meta ads; profit (data/profit.json with the owner's costs in data/costs.json) is what is left per day after VAT, products, shipping, fees and ads; landing pages (data/pages.json) are visits, orders and revenue per page and per creative code, read from the UTMs in the ad links, next to Meta spend. Also connects the shop and ads the first time. TRIGGER when the owner says "connect my shop", "connect my ads", "refresh my numbers", "how are my landing pages doing", "show my real profit", "what do I really earn", pastes a message with costs from the Profit page, during hq-install, at the start of a session when data/numbers.json is older than a day, or from the daily scheduled refresh. Also sets up the daily notification on their phone: "set up notifications for my HQ".
---

# Numbers, profit and landing pages

The HQ website cannot call Claude's connectors itself. You read the data through the connectors and write a snapshot into `data/`; a push puts it online. Read-only, always: never change anything in the shop or the ad account here.

## 1. Connect (first time only)

- **Shop (Shopify):** check the official Shopify connector is there (its `store_info` tool). If not: "In the Claude app: Settings, Connectors, find **Shopify**, click Connect and sign in to your store. Tell me when it says connected." Then call `store_info` and check the store name matches `hq/business.md`. If it is **another store**, stop: say "Claude is connected to <store>, not to this one. Shall I switch to this store, or skip the shop for now? Switching logs Claude out of <store>; you can switch back any time." On "switch": call the connector's `switch-shop` tool, then `store_info`; that opens the Shopify login, where they pick this store. Check the name again. If the login does not open: Settings, Connectors, Shopify, disconnect and connect again with this store. Never load the numbers of another store into this HQ. Another shop system: use its official connector if Claude has one; otherwise skip the shop numbers and say so in one line.
- **Ads (Meta):** check the official Meta Ads connector (its `ads_get_ad_accounts` tool). If not: "Settings, Connectors, **Meta Ads**, Connect, log in with Facebook and approve." Then read their ad accounts (all pages) and look for the one that matches this business by name. Found: "I found the ad account <name>. Is that the one?" Not found: ask for the name or number of the account. Never print the whole list: it can hold accounts of clients or other brands. Write it in `hq/business.md` frontmatter as `meta_ad_account: <id>`.
  **More than one brand in that account?** Look at the campaign names of the last 90 days. If they clearly belong to several brands (or the owner says so), ask which word is in the campaign names of this business and write it as `meta_campaigns: <word>`. Show only the names you need for the question.
- No pasted keys, no developer apps. If the owner does not run Meta ads, skip it.

## 2. Numbers (daily)

Shop, through the Shopify connector's read-only GraphQL tool (ShopifyQL keeps the answer small; never pull order by order):

- per day, the last 90 days and today: `FROM sales SHOW orders, total_sales GROUP BY day SINCE -90d UNTIL today ORDER BY day LIMIT 200`
- new or returning per day: `FROM sales SHOW orders GROUP BY day, new_or_returning_customer SINCE -90d UNTIL today ORDER BY day LIMIT 400`
  (leave out the rows without a value)
- visits and checkout steps per day, for the conversion rate: `FROM sessions SHOW sessions, sessions_with_cart_additions, sessions_that_reached_checkout, sessions_that_completed_checkout GROUP BY day SINCE -90d UNTIL today ORDER BY day LIMIT 200`
  (write them in this order as `sessions`, `carts`, `reached` and `checkouts`; the app works out the rates. If a day in the file has no `carts` yet, read all 90 days once.
  If sessions are not allowed for this shop, leave all four out: the page then shows no conversion rate)

The first time you read all 90 days. After that read only the last 7 days and today, replace those rows in the file, and drop
rows older than 90 days. The same goes for the ads, the profit and every other list with days.

Ads, through the Meta Ads connector (`ads_get_ad_entities`, account from `meta_ad_account`).
**With `meta_campaigns` in `hq/business.md`**, in every Meta read of every HQ skill: never use `level: ad_account` (it adds up all brands). Use
`level: campaign` with `filtering: [{ field: "name", operator: "CONTAIN", value: ["<word>"] }]` and add the campaigns up per day (days without a row are 0);
at `level: ad` filter on `campaign.name` in the same way. Without it:

- `level: ad_account`, fields `amount_spent, omni_purchase, omni_purchase_values`, `time_range` from 90 days ago until today, `time_increment: "1"`: per day;
- `level: ad`, fields `name, amount_spent, omni_purchase`, `sort: amount_spent_descending`, `limit: 8`: where the money went. Once per
  choice of the date filter, with a `time_range`: `today`, `yesterday`, `7d`, `14d`, `30d` (full days, so they end yesterday) and `max`
  (all days in the file). Skip ads that spent nothing.

The file always holds today as the last day. The app knows from `updated` that this day is not over: it shows it only under
Today and counts full days everywhere else. Write `updated` in the time of the shop.

Write `data/numbers.json`:

```json
{
  "updated": "2026-12-09T07:00",
  "currency": "EUR",
  "sources": { "shop": "Shopify, official connector (read-only)", "ads": "Meta ads, official connector (read-only)" },
  "shop": { "days": [{ "date": "2026-12-08", "orders": 7, "sales": 708.8, "new": 7, "returning": 0, "sessions": 234, "carts": 16, "reached": 11, "checkouts": 6 }], "note": "Sales include VAT, as Shopify reports them." },
  "ads": { "account": "<name>", "days": [{ "date": "2026-12-08", "spend": 406.24, "purchases": 4, "value": 523.9 }],
           "top": { "today": [], "yesterday": [], "7d": [{ "name": "<ad name>", "spend": 580.77, "purchases": 16 }], "14d": [], "30d": [], "max": [] } },
  "notes": [{ "text": "One plain sentence about what changed and why it matters.", "source": "Shopify" }]
}
```

`notes` are about the last 7 full days against the 7 before, and say so. 3 to 5 sentences the owner would want to hear from a sharp assistant: what moved, the biggest cost, the best and worst ad, anything odd (a day with bulk orders, a drop after a sale). Only from these numbers. Cost per order is ad spend divided by **shop** orders, never Meta's own purchase count. Leave out `ads` when there are no ads.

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
  "updated": "2026-12-15T07:00", "window": "Last 30 days", "from": "2026-11-15", "currency": "EUR",
  "sources": "Shopify and Meta ads, official connectors (read-only)",
  "items": [{ "path": "/pages/kids-mess", "name": "Kids mess page", "url": "https://shop.com/pages/kids-mess",
              "sessions": 1820, "orders": 41, "revenue": 1302.5, "spend": 640.2, "clicks": 2210,
              "creatives": [{ "code": "c014", "sessions": 610, "orders": 17 }] }],
  "periods": { "today": [], "yesterday": [], "7d": [], "14d": [], "30d": [] }
}
```

`items` is the last 30 full days and `from` its first day. `periods` holds the same kind of list for each choice of the date filter:
count them from the same visits and orders (add `day` to the GROUP BY of the visits), and ask Meta once per choice for the spend.

Page names come from `data/conventions.json` (pages) when the path matches; otherwise use the path. Only pages with ad
traffic or orders from ads. Then update `perf.sessions` and `perf.orders` per creative in `data/creatives.json`.
Add one note to `data/numbers.json` about the best and the weakest page when there is something worth saying.

## 4. Profit (daily, with the numbers)

What is really left. The app does the arithmetic (`lib/profit.js`); you only write what the shop and Meta say, and what
the owner says things cost. Never calculate profit in your head and never fill in a cost yourself.

**Which orders.** First time only: `FROM sales SHOW orders, total_sales GROUP BY sales_channel SINCE -28d UNTIL yesterday`. If
there are wholesale or draft orders, ask: "I see N draft or wholesale orders. Leave them out, so you see what your webshop
and ads earn?" On yes, add `WHERE sales_channel NOT IN ('Draft Orders', ...)` to both queries below, write the names in
`exclude_channels` in `data/costs.json`, and use that every time.

Shop, through the Shopify connector's read-only GraphQL tool. The last 90 days and today (the app shows today only under Today):

- per day: `FROM sales SHOW orders, total_sales, taxes GROUP BY day SINCE -90d UNTIL today ORDER BY day LIMIT 200`
- units per day: `FROM sales SHOW quantity_ordered GROUP BY day, product_variant_id SINCE -7d UNTIL today ORDER BY day LIMIT 1000`,
  then `SINCE -14d UNTIL -7d`, and so on until you have 90 days (`UNTIL -7d` stops the day before, so no day is missed or counted twice). Skip rows without a variant id. Exactly 1000 rows means it was cut off: take fewer days at a time.
- the products that sold: `nodes(ids: ["gid://shopify/ProductVariant/<id>", ...]) { ... on ProductVariant { id title price product { title } inventoryItem { unitCost { amount } } } }`.

Ads, through the Meta Ads connector: `level: ad_account`, field `amount_spent`, the same days, `time_increment: "1"`. If the
ad account has another currency than the shop, convert with today's rate and say so in `sources`.

Write `data/profit.json`:

```json
{
  "updated": "2026-12-15T07:00", "currency": "EUR",
  "sources": "Shopify and Meta ads, official connectors (read-only)",
  "without": ["draft orders"],
  "products": [{ "id": "52591220785489", "title": "Stain wipes", "price": 8.95, "shopifyCost": 0.48 }],
  "days": [{ "date": "2026-12-14", "orders": 4, "sales": 287.85, "vat": 49.96, "ads": 101.2, "items": { "52591220785489": 12 } }]
}
```

`sales` is `total_sales` (VAT and shipping included, discounts and refunds already off); `vat` is `taxes`; `shopifyCost` is null when Shopify has none;
the title gets the variant name unless that is "Default Title".

**The costs** live in `data/costs.json`, all without VAT:

```json
{ "vat": { "mode": "rate", "rate": 21 }, "shippingPerOrder": 6.5, "packagingPerOrder": 0.8, "feePercent": 1.8, "feeFixed": 0.25,
  "products": { "52591220785489": 0.48 }, "monthly": [{ "name": "Apps", "amount": 120 }], "exclude_channels": ["Draft Orders"] }
```

- **The first time:** push, then say: "Your Profit page is online, under Performance. It asks what things cost you. Fill it in
  there and click Copy for Claude, or just tell me here." If they tell you, ask one at a time: VAT (are your prices with
  VAT, which rate?), shipping per order, packaging, payment fee, then only the products without a cost, best sellers first.
- **They paste the message from the page:** replace those fields in `data/costs.json` exactly as given (keep
  `exclude_channels`), push, and say what the profit per order is now.
- An unknown cost stays out of the file. The page then says what is missing. Zero only when the owner says it is zero.
- `products` wins from Shopify's cost. Offer once: "Shall I also put these costs in Shopify, so its own reports are right?"
  Only on a yes, and only `inventoryItemUpdate` with `cost` for those products.
- VAT: `rate` takes the same rate off every order (safe when prices include VAT). `shopify` uses what Shopify recorded:
  only right when their tax settings are. If the two differ a lot, say so and send them to their accountant; do not give tax advice.

**Check it once with the owner:** take 3 recent orders from the shop and do the sum together, line by line: what the buyer paid, VAT,
product, shipping, fee. If it does not match what they expect, a cost is wrong. No names or addresses in the files or the chat.

Know the limits and say them when asked: refunds count on the day they were paid back; a cost you change counts for all days shown;
shipping is an average per order.

## 5. Put it online

`git add data && git commit -m "Numbers <date>" && git push`. Tell the owner in at most 3 lines what changed (the first note is usually enough).

## 6. Keep it fresh

After the first run, offer once: "Shall I refresh your numbers every morning at 7?" On yes, create a scheduled task in the Claude app (in this HQ folder) with the prompt: "Use the hq-numbers skill: refresh the numbers, the profit and the landing pages, then the hq-creatives skill: pick up new files in the HQ inbox and new ads, then refresh my own pages (the `refresh` line of each page in data/own-pages.json), then push, wait a minute and run `node lib/notify.mjs`." Claude also refreshes at the start of a session when `data/numbers.json` is older than a day.

## 7. A notification on their phone

Yesterday's sales, orders and ad spend on their lock screen, once a day, after the refresh. On "set up notifications for my HQ",
or offer it once when the HQ is online and the daily refresh is on.

**Set it up (once, in the HQ folder, only when `data/notify.json` does not exist).** It needs a small private storage in their own
Vercel account, which remembers which phones said yes. Tell them that in one line and get their yes.

1. Vercel overwrites `.env.local` in this step and the password lives there. Keep a copy and put it back, in one go, and show nothing of either file:
   `cp .env.local .env.keep.local && npx --yes vercel@54.14.2 blob create-store <project name> --access private --yes > /dev/null 2>&1; mv .env.keep.local .env.local && git checkout .gitignore`
2. Check: `grep -c '^HQ_PASSWORD=' .env.local` gives 1, and `npx --yes vercel@54.14.2 env ls` lists `BLOB_READ_WRITE_TOKEN` (the name is enough).
3. Write `data/notify.json`: `{ "address": "https://<their HQ address>" }`. Commit and push: the storage only works after this new deploy.
4. After a minute run `node lib/notify.mjs`. "No phone has notifications on." means it works.

**Then they do this on their phone:** "Open your HQ from your home screen, not in Safari. On Today, tap Turn on notifications, then Allow.
Tap Send a test and lock your phone." An iPhone only allows this from the home screen (iOS 16.4 or newer).

**Every day:** after the push, wait a minute and run `node lib/notify.mjs`. It sends once per day, only when yesterday is in the numbers,
and says in one line what it did. If the daily refresh was set up before, add that line to its prompt.

- The computer must be on for the refresh, so also for the notification.
- It stops when they tap Turn off at the bottom of Today. If nothing arrives: turn it off and on again, and check Settings, Notifications on the phone.
- Never send anything else with it unless the owner asks for it.
