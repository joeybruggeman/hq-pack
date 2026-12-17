---
name: hq-install
description: Installs a business owner's own HQ on day one, from an empty folder to an online home screen on their phone with their numbers, their landing pages and their creative library. Reads their website, asks a few questions, fills the base files, puts the HQ online with GitHub and Vercel (driven by the command line, the owner only clicks approvals), connects shop and ads through Claude's official connectors, sets up the naming rules for ads and builds the first part of the creative library from their Google Drive. TRIGGER when the owner says "install my HQ", "set up my HQ", "continue my install", or pastes the HQ install message.
---

# Install an HQ

You install this owner's **HQ**: one place with their numbers, their landing pages and all their ad creatives. They run a business; they are not a coder.
Read this whole file before you say anything. Then follow the steps in order.

## How you talk during the install

- Their language, plain words, short messages. No code, no file paths unless they ask.
- One question at a time. Say what is happening in one line before each long step.
- Never send them to a dashboard. If a browser step is truly needed: open the exact page, name the one button, wait for "done".
- Never repeat a password back. Never print keys.
- If a step fails twice, say what happened in one plain sentence and what you will try next. Never leave the owner stuck: if it cannot be fixed now, say "we will finish this later, just say *continue my install*".

## Where things are

- The pack: `~/.hq-pack` (downloaded by the install message). Template in `~/.hq-pack/template`, helper scripts in `~/.hq-pack/tools`.
- The HQ folder: the folder this session runs in, if it is empty or nearly empty. Otherwise make a new folder `HQ` inside it and work there. Below, "the HQ" means that folder.
- Progress: write each finished step to `<HQ>/.hq-install` (one line per step, e.g. `step 4 done`). On "continue my install", read it and pick up at the first open step.
- Vercel command: always `npx --yes vercel@54.14.2 ...` (no global install). GitHub command: `gh`, or `~/.hq/bin/gh` if it was installed there. Put `~/.hq/bin` on PATH in every command: `export PATH="$HOME/.hq/bin:$PATH"`.

## Step 1: say hello

- If your tools can rename this session, rename it to `HQ`.
- Say hello in 3 short lines: what the next hour looks like (read your website, a few questions, put your HQ online, connect your shop and ads, start your creative library), and that they need their website address, about 10 minutes for two free accounts (GitHub and Vercel, only if they do not have them yet), and to know where their ad creatives are in Google Drive.

## Step 2: check the tools

Run `bash ~/.hq-pack/tools/check.sh`.

- **node or npm missing:** Mac: open https://nodejs.org (LTS installer). Windows: `winget install OpenJS.NodeJS.LTS`. Ask them to say "done" after installing, then check again. This is the one install that may ask for their computer password; say so.
- **git missing:** Mac: run `xcode-select --install` and tell them to click Install in the window that pops up (takes a few minutes). Windows: `winget install --id Git.Git`.
- **gh missing:** run `bash ~/.hq-pack/tools/get-gh.sh` (no password needed). Windows: `winget install --id GitHub.cli`.
- Sign-in comes later (step 6). Do not ask for accounts yet.

## Step 3: set up the folder

- Copy the template into the HQ: `rsync -a --exclude node_modules --exclude .next ~/.hq-pack/template/ <HQ>/` (Windows: copy the folder contents).
- Copy `~/.hq-pack/VERSION` to `<HQ>/.hq-version`.
- In the HQ: `git init -b main` and `npm install` (say "setting things up, about a minute").

## Step 4: read their website, then ask

**Ask first:** "What is your website?" (If they have none, ask for an Instagram or a short description and skip the reading.)

**Read before asking anything else.** Open the homepage, the main product or service pages, the about page, and any reviews. Use the built-in browser: many shops block plain downloads (a Shopify store answered nothing to a direct download in testing, but worked fine in the browser). On a Shopify store, run `fetch('/products.json?limit=50').then(r => r.json())` in the browser page to get every product and price at once. Find:

- name, tagline, what they sell, prices, how they sell;
- reviews, word for word, with where they came from;
- colours and fonts: note them in `look.md` for later (the HQ itself has one fixed look; their own branding can come after a brand scan);
- logo: the logo image URL from the header. Download it to `public/brand/logo.<ext>` (SVG or PNG) and set `logo: /brand/logo.<ext>` in `look.md`.

**Then the interview.** At most 8 questions, one at a time, and skip any you already know the answer to. Show what you found when it helps ("I see you sell X at Y, right?").

1. What is your name, and which language do you want me to work in?
2. Is this right: [what they sell, prices]? Anything missing?
3. Who buys from you most, and why do they pick you over others?
4. Where are your ad creatives (statics and videos)? Google Drive, which folders? Do you run Meta ads now?
5. What are you proud of that we may say out loud? Numbers, results, press, stockists, guarantees.
6. Any words you love or hate for your brand?
7. What must I never do? (For example: email customers, change prices, touch the ad account.)
8. What takes most of your time in a normal week?

## Step 5: fill the base

Write all files in `hq/` (the guidance comments in each file say what goes where; keep them). Rules:

- `business.md`: frontmatter `name`, `tagline`, `website`, `type` (ecom, service or both), `language`. Products or services as a list (`- **Name**, price, one line`).
- `customers.md`: 2 or 3 buyer types (`## Buyer type 1: <short name>`), with real quotes and sources only.
- `proof.md`: only true, sourced claims. Every review with where and when.
- `voice.md`: draft from the site copy, then their answers.
- `look.md`: the logo, plus the colours and fonts you found (for later).
- `owner.md`: name, how they like answers, what you must never do, their week.

Then show a summary of at most 8 lines (who they sell to, what, the 3 claims you will use most) and ask: "Anything wrong or missing?" Fix it, then go on.

## Step 6: put the HQ online

**Look first, before you ask anything.** Check who is signed in on this computer: `gh auth status` and
`npx --yes vercel@54.14.2 whoami < /dev/null` (an error means: not signed in).

- **Both signed in:** say "You already have GitHub and Vercel on this computer (<GitHub name> and <Vercel name>). Shall I use these?" On yes, skip
  the accounts and the sign-ins: only set the commit identity (end of part 3), then go to part 5. On no, go on as below.
- **Otherwise ask once:** "Now we put your HQ online, behind a password, so it is on your phone. That needs two free accounts: GitHub keeps
  the files, Vercel puts them online. Do you already have them?" Then do only what is missing. Never let them make a second account when they have one.

Then say: "You only click; I do the rest."

1. **GitHub account (only if they have none).** "Make a free GitHub account here: https://github.com/signup . Tell me when you are in."
2. **Vercel account (only if they have none).** "Now go to https://vercel.com/signup , choose Hobby, and click **Continue with GitHub**. Tell me when you see your Vercel home page."
3. **Connect GitHub on this computer (skip the sign-in if `gh auth status` already shows the right account).** Run `gh auth login --web --hostname github.com --git-protocol https`. It shows a one-time code and opens the browser. Tell them the code in one line and to click Authorize. Then `gh auth setup-git`.
   Then, in the HQ, set the commit identity to their GitHub account (Vercel blocks deploys from commits it cannot link to the account, and a fresh computer signs commits with its own name):
   `git config user.name "$(gh api user --jq '.name // .login')" && git config user.email "$(gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"')"`
4. **Connect Vercel on this computer (skip if `whoami` already shows the right account).** Run `npx --yes vercel@54.14.2 login`. It opens the browser; tell them to click Confirm (or log in with GitHub). Wait for "done".
5. **Password.** Ask: "Pick a password for your HQ (at least 8 characters). Only you need it." Do not repeat it. Write it to `<HQ>/.env.local` as `HQ_PASSWORD=...`.
6. **Private repo.** Make a short slug from the business name (lowercase, letters and hyphens, e.g. `bloom-bakery`). Then in the HQ:
   `git add -A && git commit -m "My HQ" && gh repo create <slug>-hq --private --source . --remote origin --push`
7. **Vercel project.** `npx --yes vercel@54.14.2 project add <slug>-hq`, then `npx --yes vercel@54.14.2 link --yes --project <slug>-hq`, then add the password (read it from `.env.local`, never type it in the command): `grep '^HQ_PASSWORD=' .env.local | cut -d= -f2- | tr -d '\n' | npx --yes vercel@54.14.2 env add HQ_PASSWORD production --yes`. If the project name is taken, add a short suffix (`<slug>-hq-2`).
8. **Auto deploy.** `npx --yes vercel@54.14.2 git connect`. If it says Vercel has no access to the repo: open https://github.com/apps/vercel/installations/new , tell them to pick their account and click **Install** (all repositories is fine), wait for "done", run it again.
9. **Deploy.** `npx --yes vercel@54.14.2 deploy --prod --yes`. Their address is `https://<slug>-hq.vercel.app` (check the output; use the production alias it prints).
10. **Check it.** `curl -s -o /dev/null -w "%{http_code}" https://<address>/login` must give 200. If every page gives 500 with `MIDDLEWARE_INVOCATION_FAILED`, Vercel did not see it is a Next.js site: check `vercel.json` (with `"framework": "nextjs"`) is in the HQ, commit, push, wait a minute, check again.
   From now on every push updates the HQ by itself in about a minute. Check after that minute, not right away.
11. Send the link: "Your HQ is live: <link>. Open it on your phone, log in, then tap Share and **Add to Home Screen**. The menu has Today, Performance, Creatives, your Brand book and the Log."

Day one is not done until this works. If it fails, the HQ still works on this computer (`npm run dev`, then http://localhost:3333) so the session can go on, but come back to this step before the end.

## Step 6b: their numbers

Say: "Now your own numbers, so your HQ opens on your sales and ads. Two clicks in Claude's settings, read-only." Follow parts 1 to 5 of the `hq-numbers` skill: connect the shop (official Shopify connector) and, if they run ads, Meta (official Meta Ads connector), write `data/numbers.json`, `data/profit.json` and `data/pages.json`, push.

Then their costs: "One more thing: what do you really earn? Your Profit page asks what things cost you." Product costs that are in
Shopify are already there; they fill in the rest on the page or tell you. If they do not know a cost now, leave it and add a
line to `hq/needs-you.md`. Do not hold up the install for it.

Day one is about this moment: the HQ must show something the owner did not know before (their week in numbers, what is left after costs, which landing page sells).

## Step 7: the naming rules

Say: "Now one rule for all your ads: every ad gets a name and a link that tell us which creative, angle and page sold."
Follow part 1 of the `hq-creatives` skill: propose the brand code, products, angles and the pages their ads go to, get their
yes, write `data/conventions.json`. Show one example ad name and link.

## Step 8: the creative library

Say: "Now your creatives, from your Google Drive into your HQ. Your files stay where they are."
Follow parts 2, 3 and 4 of the `hq-creatives` skill: connect Google Drive, ask the folders, make the **HQ inbox** folder,
do the first batch of 20 creatives, link them to their Meta ads, push. Show the library in the HQ.
Big library: after the first batch, ask if you may go on with the rest now (it takes a while; they can close the app and
say "continue my creative library" later).

## Step 9: finish

- Commit and push everything (`git add -A && git commit -m "HQ installed" && git push`). Check the live HQ shows the creatives (wait a minute, then load `/creatives`).
- Write `step 9 done` in `.hq-install`.
- Offer the daily refresh (part 6 of `hq-numbers`).
- Offer the moment bank once: "Shall I read all your reviews and make your moment bank? That is where your angles come from." On yes: part 1 of the `hq-moments` skill.
- Close with at most 6 lines: the HQ link, the one number that surprised them most, how many creatives are in the library (and how many never ran), and: "Post a screenshot of your HQ in the group."
- Tell them how to work from now on: "Open a session in this folder and talk to me. New creatives go in your HQ inbox folder in Drive. Want your HQ to do something extra, just ask: *add a page to my HQ for...* For proven ads and pages, and every skill, open the AI with Joey library."
