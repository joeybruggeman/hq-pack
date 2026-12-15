---
name: hq-update
description: Keeps an owner's HQ up to date. Two jobs: put the latest changes online (commit, push, check the live home screen), and pull a new version of the HQ pack without touching the owner's own data. TRIGGER when the owner says "update my HQ", "put it online", "my HQ does not show X", "get the latest HQ version", or after any change in hq/ or data/.
---

# Update the HQ

Run inside the HQ folder. Use `export PATH="$HOME/.hq/bin:$PATH"` in every command. Vercel commands: `npx --yes vercel@54.14.2 ...`.

## A. Put changes online (most common)

1. `git status`. If nothing changed, say so in one line.
2. `npm run build` to check the home screen still builds. If it fails, the cause is almost always a file in `hq/` (broken frontmatter (a `---` block that is not closed, a value with `:` that needs quotes) or a broken `data/*.json`. Fix it and build again.
3. `git add -A && git commit -m "<what changed, in plain words>" && git push`.
4. Wait about a minute, then check: `npx --yes vercel@54.14.2 ls --environment production` (the newest should say Ready). If it shows Error, run `npx --yes vercel@54.14.2 inspect <url> --logs`, fix, push again.
5. Tell the owner in one line: "It is on your HQ."

To undo: `git revert <commit>` and push (preferred), or `npx --yes vercel@54.14.2 rollback` for an emergency.

## B. Get a new version of the pack

1. Update the pack: `git -C ~/.hq-pack pull` (if that fails: delete `~/.hq-pack` and clone it again from the address in `~/.hq-pack/README.md`).
2. Compare `~/.hq-pack/VERSION` with `.hq-version`. If equal, say "You have the latest version" and stop.
3. Copy the skills: every folder in `~/.hq-pack/skills` to `~/.claude/skills` (replace).
4. Copy **only pack-owned files** from `~/.hq-pack/template` into the HQ (replace):
   `CLAUDE.md`, `app/`, `lib/`, `components/`, `data/README.md`, `middleware.js`, `next.config.mjs`, `vercel.json`, `jsconfig.json`, `package.json`, `package-lock.json`, `.gitignore`.
   First delete the HQ's `app/`, `lib/` and `components/` so pages the pack dropped are gone too,
   **except `app/(hq)/own/`**: those are the pages the owner had built (skill `hq-build`). Keep that folder exactly as it is.
   **Never** touch: `app/(hq)/own/`, `data/*.json`, `hq/`, `public/brand/`, `public/files/`, `.env.local`.
5. If the template has new files in `hq/` or `data/` that the HQ lacks, copy those (new files only, never overwrite).
   Going from 1.x to 2.0: the HQ no longer has teammates, Market or buttons. Leave `team/`, `work/`, `roles/` and
   `data/market.json` in the repo (the owner's history) but they are no longer shown; the skill `hq-hire` is gone. Then run
   the `hq-creatives` skill (naming rules and creative library), since that is what 2.0 is about.
6. `npm install`, `npm run build`. Open each page in `data/own-pages.json` and fix it if the update broke it. If the build fails, put the old files back (`git checkout -- .`) and tell the owner in one line that the update waits.
7. Copy the new VERSION into `.hq-version`, then do part A to put it online.
8. Tell the owner in at most 3 lines what is new (read `~/.hq-pack/CHANGELOG.md`).
