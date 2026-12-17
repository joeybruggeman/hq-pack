---
name: hq-creatives
description: Builds and keeps the owner's creative library in their HQ. Sets up the naming rules (brand code, products, angles, the pages ads go to), reads their ad creatives from Google Drive through Claude's official connector, gives every creative a permanent code (c001, c002, ...) and tags (product, angle, format, hook), makes small previews, and links each creative to the Meta ads it ran in. Every new ad then gets a name and a link with UTMs from these rules, so the numbers show which creative, angle and page sold. TRIGGER on "set up my creative library", "update my creative library", "add these creatives", "set up my naming rules", "name my ads", during hq-install, and from the daily refresh when the Drive inbox has new files.
---

# Creative library

The owner's creatives usually sit in a Google Drive with a random structure. This skill turns them into one library in the
HQ: every creative with a code, tags, a preview and how it ran. **The files stay in their Drive**: the HQ keeps only a small
preview and a link. Write in the owner's language, keep it simple, and never show code.

Data files (never edit by hand elsewhere): `data/conventions.json`, `data/creatives.json`, previews in `public/files/creatives/<code>.jpg`.

## 1. Naming rules first (once)

The rules make every ad name and ad link readable later. Propose them, the owner says yes, then write `data/conventions.json`:

```json
{
  "brand": "SWUBIE",
  "products": [{ "key": "wipes", "name": "Stain wipes" }],
  "angles": [{ "key": "kidsmess", "name": "Kids make a mess", "note": "parents of toddlers" }],
  "formats": ["ugc", "studio", "before_after", "demo", "talking_head", "b_roll", "static"],
  "hooks": ["question", "bold_claim", "visual_shock", "problem_callout", "curiosity"],
  "pages": [{ "key": "lp01", "name": "Kids mess page", "url": "https://shop.com/pages/kids-mess", "product": "wipes", "angle": "kidsmess", "type": "landing" },
            { "key": "pdp", "name": "Product page", "url": "https://shop.com/products/wipes", "product": "wipes", "type": "product" }],
  "nextCode": 1
}
```

- **brand**: short, capitals, no spaces (the shop name, shortened).
- **products**: what they advertise, from the shop (Shopify connector) and `hq/business.md`. Keys short and lowercase.
- **angles**: 5 to 9 reasons people buy, from `data/moments.json` when it is there (skill `hq-moments`), otherwise `hq/customers.md` and their reviews. Key = one word (`kidsmess`). Plus
  `general` for ads without a clear angle.
- **pages**: every page their ads send people to: landing pages `lp01`, `lp02`, ... and the product page `pdp`. Ask
  which pages they use; read their live Meta ads' links (Meta connector) to find the ones in use.
- Keep `formats` and `hooks` as they are unless the owner asks.
- Values in names never have spaces or underscores. The HQ builds names and links from this file:
  - ad name `BRAND_product_angle_page_code`, e.g. `SWUBIE_wipes_kidsmess_lp01_c014`
  - ad link `page?utm_source=meta&utm_medium=paid&utm_campaign=BRAND_product_angle&utm_content=code`

## 2. Read the creatives from Google Drive

1. Check Claude's official **Google Drive** connector is connected. If not: "In the Claude app: Settings, Connectors,
   Google Drive, Connect." (On a Mac with Google Drive for desktop, a local Drive folder works too.)
2. Ask which folders hold their ads (finished statics and videos). Skip raw footage, deliveries, product photos and
   archives unless they say otherwise.
3. Ask them to make one folder **HQ inbox** in Drive: new creatives go there from now on, and you pick them up.
4. List the files (images and videos). Skip duplicates: the same name with " (1)" or "copy", and the same size and
   length as one already in the library. Skip files already in `data/creatives.json` (match on the Drive file id).
5. **Codes they already use.** Before you give out the first code, look for codes like `c014` in the file names, in their ad
   names and in `utm_content` of their ad links (Meta Ads connector). Found some: those stay, a creative keeps the code it
   has, and `nextCode` starts after the highest one. Otherwise an old ad and a new creative share a code and the numbers mix.

## 3. One creative at a time (batches of 20, then push)

For each file:

1. **Download** it to `.hq-cache/` in the HQ folder (git ignores it; delete the cache when the batch is done).
2. **Preview**: an image becomes a 600 px wide JPG; a video gives a frame at 1 s as the preview (JPG, 600 px wide, `-q:v 4`; many ffmpeg builds cannot write WebP) and 4 frames spread
   over its length to look at (`ffmpeg`; `ffprobe` gives the length and shape). No ffmpeg: install it for them
   (Mac `brew install ffmpeg`, Windows `winget install ffmpeg`), or use Drive's own thumbnail for videos.
3. **Look and tag** yourself (no API): look at the image or the frames and fill in, from the rules only:
   `product`, `angle`, `format`, `hook`, a short `title` (what you see, 3 to 8 words), `hookLine` (the first words on
   screen or the opening line, word for word), `onScreen` (other text on screen, short). Unsure about an angle: `general`.
4. **Code**: the code it already has (part 2, step 5), else the next `c###` from `nextCode` (3 digits: c001), then raise `nextCode`. A code is never reused, also not
   after a creative is removed.
5. **Write** the entry to `data/creatives.json` and the preview to `public/files/creatives/<code>.jpg`:

```json
{
  "updated": "2026-12-15",
  "currency": "EUR",
  "source": "Google Drive: Ads / Finals",
  "items": [{
    "code": "c014", "title": "Toddler spills yoghurt on the couch", "file": "final_v3_couch.mp4",
    "driveId": "1AbC...", "drive": "https://drive.google.com/file/d/1AbC.../view",
    "thumb": "/files/creatives/c014.jpg", "type": "video", "aspect": "9:16", "seconds": 23,
    "product": "wipes", "angle": "kidsmess", "format": "ugc", "hook": "visual_shock",
    "hookLine": "She did it again", "onScreen": "1 wipe, no stain", "creator": "Anna", "added": "2026-12-15",
    "ads": [], "perf": {}
  }]
}
```

After every batch: `git add data public/files/creatives && git commit -m "Creatives: <n> added" && git push`, and tell the
owner in one line how far you are.

**File names in Drive**: never rename or move their files without asking. Offer once: "Shall I put the code at the
start of each file name (c014 final_v3_couch.mp4)? Then you find any creative in Drive by its code." Only on their yes.

## 4. Link creatives to their Meta ads

With the **Meta Ads** connector (`ads_get_ad_entities`, account from `meta_ad_account` in `hq/business.md`; with `meta_campaigns` there, only ads whose `campaign.name` contains that word), level `ad`,
fields `name, status, effective_status, amount_spent, inline_link_clicks, omni_purchase, ctr` plus the creative's
thumbnail and link, last 30 days. For each ad, find its creative, in this order:

1. the code in the ad name (`_c014`);
2. the ad name equals the file name (without the extension, " - Copy" and similar);
3. look: compare the ad's thumbnail with the library previews yourself. Same picture: link it. Not sure: put it on a
   short list and ask the owner (show both images).

Write per creative `ads` (`id`, `name`, `status`, `url`) and `perf` for the window (`window`, `spend`, `purchases`,
`ctr` as a fraction (Meta says 1.48%: write 0.0148), plus `sessions` and `orders` from `data/pages.json` for its code when that exists). `status` follows from the ads:
an active ad = `live`, only stopped ads = `stopped`, none = `never`.

**Old ad names**: ads named before the rules can be renamed to the convention. Renaming a live ad is safe (its link is
what matters). Show the owner the list (old name, new name) and rename only after their yes, with `ads_update_entity`.
Never change a live ad's link.

## 5. New ads

Every creative page in the HQ shows its ready ad name and link per page, with a copy button. When the owner (or a skill)
launches an ad, use exactly those. A creative gets its code before it goes into any ad.

## 6. Keep it fresh

On "update my creative library" and in the daily refresh: read the **HQ inbox** folder, add what is new (step 3), then
move nothing: tell the owner which files are in, and offer to move them into their normal folders. Re-run step 4 for ads
started since the last run. Push and tell the owner in one or two lines.
