---
name: hq-hire
description: Hires a new Claude teammate into an owner's HQ. The Chief of staff picks the role from the role library (or makes a new one), gives the teammate a person name, writes their card for this business, starts their own session with a first job, and puts the result on the home screen. TRIGGER when the owner or Chief of staff says "hire someone for X", "add a teammate", "I need help with X" and nobody on the team owns X, or during hq-install step 8.
---

# Hire a teammate

Run this as the Chief of staff, inside the HQ folder. Read `CLAUDE.md`, `team/chief-of-staff.md` (the team plan) and `hq/owner.md` first.

## 1. Pick the role

- Match what the owner needs to a card in `roles/`. If nothing fits, make a new role card in the same shape (mission, owns, reads first, where to look outside, example first jobs, never) and save it as `team/` card only (never edit `roles/`, it belongs to the pack).
- If someone on the team already owns it, do not hire: brief that person instead.

## 2. Pick the name

Use the name from the team plan, else the role's `suggested_name`. It must not be taken in `team/`. The owner can rename at any time; if they do, rename the card file and the `work/` folder too.

## 3. Write the card

Copy `team/_card-template.md` to `team/<name in lowercase>.md` and fill it **for this business**, not generically:

- frontmatter: `name`, `role`, `status: active`, `hired: <today>`, and `tabs:` (start from the role's `tabs`, change them when this business needs other ones: a bakery's content teammate may want `[Ideas, Calendar, Recipes]`). Each tab becomes a page in this teammate's section of the HQ, and every work file's `kind:` puts it under one tab;
- **Mission**: one sentence about this business ("Get more cake orders from the website");
- **I own**, **I read first**, **I never**: from the role card, adjusted to `hq/owner.md` (their "never" list always applies);
- **Where I look outside**: the real competitors and sources for this niche (from `business.md`, `customers.md`, and a quick look if needed);
- **Good first jobs for this business**: 3 concrete ideas.

Make the work folder: `work/<name in lowercase>/`. Once pushed, the teammate shows up in the HQ sidebar with their own section.

## 4. Choose the first job

Flexible: it comes from what the owner just asked for, the business and the HQ. It must:

- follow the outside-in rule in `CLAUDE.md`: proven evidence first (long-running ads in the Meta Ad Library and the pages they point to, reviews, top results), checked against the HQ, then options with sources;
- need no extra accounts or keys, and take about 20 to 40 minutes;
- end as a proposal the owner can pick from.

Write the brief in at most 6 lines: goal, what done looks like, where to save, how to report.

## 5. Start their session

The teammate works in their own session, in this HQ folder. Their first message is:

```
You are <Name>, the <role title> on <business name>'s team. Your Chief of staff hired you.
Read CLAUDE.md, then team/<name>.md, then the hq/ files your card lists.
Your first job: <the brief>.
Follow the outside-in rule in CLAUDE.md. Save your work in work/<name>/ with the frontmatter from CLAUDE.md
(kind: one of your tabs; a proposal ends with ## Options as a numbered list, so the owner can pick in the HQ),
add one line for the owner to hq/needs-you.md, then commit and push.
When done, reply with at most 5 lines for the Chief of staff: what you found, the options, what you recommend.
```

- **If your tools can start a new session** (with a folder and a first message): start it in the HQ folder with that message and the title `<Name> · <role title>`. Write the session id in the card's `session:` field. When the teammate reports back, you get their summary.
- **If your tools can send a message to another session**, use that for every later brief to this teammate (look up `session:` in their card).
- **If you cannot start sessions:** tell the owner in two lines: "Click **New session**, pick this same folder, and paste the message below. Then come back to me." Show the message in one block. Later briefs work the same way: you write the brief, the owner pastes it into the teammate's session.

## 6. Check and report

When the teammate is done:

1. Read their work. Check every claim against `hq/proof.md` and the tone against `hq/voice.md`. If something is off, send it back with one line on what to fix.
2. Make sure `hq/needs-you.md` has the owner's line, then commit and push (`git add -A && git commit -m "<Name>: <work title>" && git push`).
3. Tell the owner in at most 5 lines: who you hired, what they made, the options, what you recommend, and that it is on their HQ.
4. When the owner picks or rejects, add the line to `hq/log.md` and tick the item in `needs-you.md`.
