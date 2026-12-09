---
name: hq-update
description: Keeps an owner's HQ up to date. Two jobs: put the latest changes online (commit, push, check the live home screen), and pull a new version of the HQ pack without touching the owner's own data. TRIGGER when the owner says "update my HQ", "put it online", "my HQ does not show X", "get the latest HQ version", or after any change in hq/, team/ or work/.
---

# Update the HQ

Run inside the HQ folder. Use `export PATH="$HOME/.hq/bin:$PATH"` in every command. Vercel commands: `npx --yes vercel@54.14.2 ...`.

## A. Put changes online (most common)

1. `git status`. If nothing changed, say so in one line.
2. `npm run build` to check the home screen still builds. If it fails, the cause is almost always a file in `hq/`, `team/` or `work/`: broken frontmatter (a `---` block that is not closed, a value with `:` that needs quotes). Fix it and build again.
3. `git add -A && git commit -m "<what changed, in plain words>" && git push`.
4. Wait about a minute, then check: `npx --yes vercel@54.14.2 ls --environment production` (the newest should say Ready). If it shows Error, run `npx --yes vercel@54.14.2 inspect <url> --logs`, fix, push again.
5. Tell the owner in one line: "It is on your HQ."

To undo: `git revert <commit>` and push (preferred), or `npx --yes vercel@54.14.2 rollback` for an emergency.

## B. Get a new version of the pack

1. Update the pack: `git -C ~/.hq-pack pull` (if that fails: delete `~/.hq-pack` and clone it again from the address in `~/.hq-pack/README.md`).
2. Compare `~/.hq-pack/VERSION` with `.hq-version`. If equal, say "You have the latest version" and stop.
3. Copy the skills: every folder in `~/.hq-pack/skills` to `~/.claude/skills` (replace).
4. Copy **only pack-owned files** from `~/.hq-pack/template` into the HQ (replace):
   `CLAUDE.md`, `roles/`, `app/`, `lib/`, `middleware.js`, `next.config.mjs`, `vercel.json`, `jsconfig.json`, `package.json`, `package-lock.json`, `.gitignore`, `team/_card-template.md`.
   **Never** touch: `hq/`, `team/` (other than `_card-template.md`), `work/`, `public/brand/`, `public/files/`, `.env.local`.
5. If the template has new files in `hq/` that the HQ lacks, copy those (new files only, never overwrite).
6. `npm install`, `npm run build`. If the build fails, put the old files back (`git checkout -- .`) and tell the owner in one line that the update waits.
7. Copy the new VERSION into `.hq-version`, then do part A to put it online.
8. Tell the owner in at most 3 lines what is new (read `~/.hq-pack/CHANGELOG.md`).

## C. Add the database (only when a block needs live data)

Not part of day one. When a block needs it: `npx --yes vercel@54.14.2 install neon`. It may open the browser once to accept Neon's terms: open it, tell the owner which button to click, wait for "done". Then `npx --yes vercel@54.14.2 env pull .env.development.local` to get the connection on this computer (never pull into `.env.local`, it holds the HQ password).
