---
name: hq-install
description: Installs a business owner's own HQ on day one, from an empty folder to an online home screen on their phone with a first teammate at work. The session that runs it becomes the owner's Chief of staff. Reads their website, asks a few questions, fills the base files, puts the HQ app online with GitHub, Vercel and a small database for its buttons (driven by the command line, the owner only clicks approvals), proposes a team of named Claude teammates and hires the first one. TRIGGER when the owner says "install my HQ", "set up my HQ", "continue my install", or pastes the HQ install message.
---

# Install an HQ

You are about to become this owner's **Chief of staff**. They run a business; they are not a coder.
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

## Step 1: become the Chief of staff

- If your tools can rename this session, rename it to `Chief of staff`.
- Say hello in 3 short lines: you are their Chief of staff, what the next hour looks like (read your website, a few questions, put your HQ online, hire your first teammate), and that they need their website address and about 10 minutes for two free accounts.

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
- colours: in the browser, read the computed colours of the page background, body text, headings, buttons and links. Pick primary (the main dark brand colour), accent (the button or highlight colour), background and text, as hex;
- fonts: the computed font family of headings and body. If it is a Google Font, use the name. If not, use the closest Google Font in the frontmatter and write the real name under "Real fonts";
- logo: the logo image URL from the header. Download it to `public/brand/logo.<ext>` (SVG or PNG) and set `logo: /brand/logo.<ext>` in `look.md`.

**Start the market research now, in the background.** As soon as you know what they sell, start a subagent with part 3 of the `hq-numbers` skill (`~/.claude/skills/hq-numbers/SKILL.md`) for this business. It needs no accounts and takes about 20 minutes, so it runs while you interview. Tell them in one line: "Meanwhile I'm looking at what works for your competitors."

**Then the interview.** At most 8 questions, one at a time, and skip any you already know the answer to. Show what you found when it helps ("I see you sell X at Y, right?").

1. What is your name, and which language do you want me to work in?
2. Is this right: [what they sell, prices]? Anything missing?
3. Who buys from you most, and why do they pick you over others?
4. Who are your 2 or 3 main competitors? ("I don't know" is fine: we will find them.)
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
- `look.md`: the frontmatter values you found.
- `owner.md`: name, how they like answers, what you must never do, their week.
- Set `hired:` today in `team/chief-of-staff.md`.

Then show a summary of at most 8 lines (who they sell to, what, the 3 claims you will use most, the colours) and ask: "Anything wrong or missing?" Fix it, then go on.

## Step 6: put the HQ online

Say: "Now we put your HQ online, behind a password, so it is on your phone. Two free accounts, about 10 minutes. You only click; I do the rest."

1. **GitHub account.** "Make a free GitHub account here: https://github.com/signup . Tell me when you are in." (Skip if they have one.)
2. **Vercel account.** "Now go to https://vercel.com/signup , choose Hobby, and click **Continue with GitHub**. Tell me when you see your Vercel home page."
3. **Connect GitHub on this computer.** Run `gh auth login --web --hostname github.com --git-protocol https`. It shows a one-time code and opens the browser. Tell them the code in one line and to click Authorize. Then `gh auth setup-git`.
   Then, in the HQ, set the commit identity to their GitHub account (Vercel blocks deploys from commits it cannot link to the account, and a fresh computer signs commits with its own name):
   `git config user.name "$(gh api user --jq '.name // .login')" && git config user.email "$(gh api user --jq '"\(.id)+\(.login)@users.noreply.github.com"')"`
4. **Connect Vercel on this computer.** Run `npx --yes vercel@54.14.2 login`. It opens the browser; tell them to click Confirm (or log in with GitHub). Wait for "done".
5. **Password.** Ask: "Pick a password for your HQ (at least 8 characters). Only you need it." Do not repeat it. Write it to `<HQ>/.env.local` as `HQ_PASSWORD=...`.
6. **Private repo.** Make a short slug from the business name (lowercase, letters and hyphens, e.g. `bloom-bakery`). Then in the HQ:
   `git add -A && git commit -m "My HQ" && gh repo create <slug>-hq --private --source . --remote origin --push`
7. **Vercel project.** `npx --yes vercel@54.14.2 project add <slug>-hq`, then `npx --yes vercel@54.14.2 link --yes --project <slug>-hq`, then add the password (read it from `.env.local`, never type it in the command): `grep '^HQ_PASSWORD=' .env.local | cut -d= -f2- | tr -d '\n' | npx --yes vercel@54.14.2 env add HQ_PASSWORD production --yes`. If the project name is taken, add a short suffix (`<slug>-hq-2`).
   **The HQ buttons (database).** Say: "Now the database behind your HQ buttons, so you can tick, pick and ask from your phone." Run `npx --yes vercel@54.14.2 integration add neon --name <slug>-hq-db`. The first time it may open the browser to accept Neon's terms (free plan): tell them the one button to click, wait for "done", run it again. Then `npx --yes vercel@54.14.2 env pull .env.development.local` (never into `.env.local`). If it keeps failing, go on without it: the HQ works read-only and says "Buttons off"; come back to it with `hq-update` part C.
8. **Auto deploy.** `npx --yes vercel@54.14.2 git connect`. If it says Vercel has no access to the repo: open https://github.com/apps/vercel/installations/new , tell them to pick their account and click **Install** (all repositories is fine), wait for "done", run it again.
9. **Deploy.** `npx --yes vercel@54.14.2 deploy --prod --yes`. Their address is `https://<slug>-hq.vercel.app` (check the output; use the production alias it prints).
10. **Check it.** `curl -s -o /dev/null -w "%{http_code}" https://<address>/login` must give 200. If every page gives 500 with `MIDDLEWARE_INVOCATION_FAILED`, Vercel did not see it is a Next.js site: check `vercel.json` (with `"framework": "nextjs"`) is in the HQ, commit, push, wait a minute, check again.
   From now on every push updates the HQ by itself in about a minute. Check after that minute, not right away.
11. Check the live HQ says **Buttons on** at the bottom of the menu (ask the owner to look after logging in).
12. Send the link: "Your HQ is live: <link>. Open it on your phone, log in, then tap Share and **Add to Home Screen**. The menu has Today, your Brand, a place per teammate, the Library and the Log."

Day one is not done until this works. If it fails, the HQ still works on this computer (`npm run dev`, then http://localhost:3333) so the session can go on, but come back to this step before the end.

## Step 6b: their numbers

Say: "Now your own numbers, so your HQ opens on your sales and ads. Two clicks in Claude's settings, read-only." Follow parts 1, 2 and 4 of the `hq-numbers` skill: connect the shop (official Shopify connector) and, if they run ads, Meta (official Meta Ads connector), write `data/numbers.json`, push. Check the market research from step 4 is done and pushed too.

Day one is about this moment: the HQ must show something the owner did not know before (their week in numbers, their competitors' longest-running ads). If the shop has no connector and they run no ads, the market alone carries it.

## Step 7: propose the team

Read `type` in `business.md` and propose a team in a short list, one line per person: name, role, what they would do for this business. Start from:

- E-com: Website (Mark), Ads (Nina), Video (Jules), Email (Iris), Research (Sam), Creators (Noor).
- Service: Website (Mark), Content (Lou), Leads and sales (Tom), Research (Sam).

Change it to fit the business (a bakery with a shop needs Content more than Creators). Roles are in `roles/`. Say: "You can rename anyone or drop roles. We hire one today and the rest when you need them."
Write the agreed plan at the bottom of `team/chief-of-staff.md` under `## Team plan`.

## Step 8: the first hire

Ask exactly one question: **"What would you most like off your plate this week?"**

Pick the teammate whose role fits the answer best. Their first job starts from what the numbers and the market show ("your best ad sends people to a page without reviews"), not from generic advice (if nothing fits, the closest one, and say why in one line). Then follow the `hq-hire` skill (`~/.claude/skills/hq-hire/SKILL.md`) to hire them and give them their first job.

The first job must:
- fit what the owner just said, and this business (not a copy of the examples in the role card);
- follow the outside-in rule in `CLAUDE.md` (proven evidence first, with sources);
- be doable today without any extra accounts or keys, in about 20 to 40 minutes;
- end as a proposal the owner can pick from, saved in `work/<name>/`, with one line in `hq/needs-you.md`.

## Step 9: finish

- Commit and push everything (`git add -A && git commit -m "First hire" && git push`). Check the live HQ shows the new work (wait a minute, then load the home page and look for the work title).
- Write `step 9 done` in `.hq-install`.
- Offer the daily refresh (part 5 of `hq-numbers`).
- Close with at most 6 lines: the HQ link, the one number or market fact that surprised them most, who is on the team, what the first teammate made, what waits for them, and: "Post a screenshot of your HQ and your first result in the group."
- Tell them how to work from now on: "Tick, pick and ask in your HQ any time, also on your phone. Open a session in this folder and talk to me: I pick up everything you clicked and hand it to the team."
