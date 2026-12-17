---
name: hq-moments
description: Builds the moment bank in an owner's HQ (data/moments.json, the Moments tab of the Brand book): the concrete moments when buyers need the product, grouped and counted, with quotes word for word from all their reviews. Then writes angles from it: one reason to buy, for one person, in one moment, each with a real quote. TRIGGER on "build my moment bank", "add new reviews to my moments", "write angles", "craft 10 angles", "angles from my moments", "why do people buy from me", or before making ads, hooks or landing pages when there is no data/moments.json yet.
---

# Moment bank and angles

A **moment** is one second in a buyer's day where they need the product: who, where, what happens.
"Great quality" is not a moment. "Busy parents" is a target group. "Tomato sauce on my new shirt, halfway through dinner" is a moment.

## 1. Build the bank

1. **Get every review, not a handful.** In this order:
   - the review widget on their shop. Judge.me is public:
     `https://judge.me/reviews/all_reviews_js_based?shop_domain=<name>.myshopify.com&platform=shopify&page=N&per_page=50` (go on until a page is empty);
   - another review app: the shop's own review pages, or ask the owner for the export (a CSV) from that app;
   - then Trustpilot, Amazon, and comments under their ads, when they have them.
   Fewer than about 20 reviews? Say so, and also ask the owner: "Think of one real customer. What was happening the moment they needed this?"
   Their answer counts too, with `by`: "The owner".
2. **Read them all, also the bad ones.** Note per review which moment it tells. Many only say "great product": leave those out.
3. **Group them.** 8 to 15 moments, the easiest to picture first. The title is what happens, the way you would tell it to a friend, not a label.
   Two reviews are enough for a moment when it is a strong one.
4. **Count honestly.** `count` is the number of reviews that really tell that moment, one per person. One review may count for two moments.
5. **Quotes word for word.** 2 to 4 per moment, strongest first. You may take one sentence out of a longer review, never change or join words.
   Check every quote against the review text with a small script before you save. `by` is the first name and the first letter of the last name at most.
   Only write "verified buyer" when the review app says so. No text from their own ads or pages: that is not a customer.
   In another language than the owner reads: add `meaning`, a plain translation.
6. Write `data/moments.json`, commit and push, and tell the owner the three strongest moments in three lines. "You find them in your Brand book, under Moments."

```json
{ "updated": "2026-12-17", "read": 214, "sources": "all reviews in the shop (Judge.me)",
  "moments": [{ "title": "Muddy paws, five minutes before the guests arrive", "note": "The sofa was just cleaned.", "count": 6,
    "quotes": [{ "text": "word for word from the review", "by": "Anna K., verified buyer", "meaning": "only when it is in another language" }] }] }
```

Seen many reviews about the same complaint? Tell the owner in one line, in the chat. It is not a moment, but no ad should promise the opposite.

## 2. Write angles from it

An **angle** is one reason to buy, for one person, in one moment. When they ask for angles:

1. Read `data/moments.json`, `hq/proof.md`, `hq/voice.md` and the angles in `data/conventions.json`. No moments yet: build the bank first.
2. Write the number they ask for (10 when they say nothing), each from another moment where you can. Strongest first (the easiest to picture, not the
   highest count), numbered, in the chat, short:
   - **the angle** in a few words
   - who it is for, and the moment
   - a first line for the ad, the way the buyer would say it, in the language of their ads (with a translation when you talk to the owner in another one)
   - the quote it rests on, with who said it
3. Leave out an angle that is already in `data/conventions.json` with the same moment; a broad one like "On the go" does not block a precise moment.
   No claim that is not in `hq/proof.md` or in the quote itself: when the quote only tells the moment, the first line promises no result.
   Fewer good moments left than they asked for? Give fewer, and offer to read the new reviews.
4. Say which one you would test first and why, in one line. Then: "Which ones do you want to keep?"
5. They pick: add those to `angles` in `data/conventions.json` (`key` one word, `name`, `note` with the moment), push, and say which keys you made.

## 3. Keep it fresh

On "add new reviews to my moments": read only the reviews since `updated`, raise the counts, add a quote only when it is stronger, and add a new moment when two or more reviews tell it.
