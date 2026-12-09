#!/bin/bash
# Prints which tools the HQ needs and whether they are here. Changes nothing.
export PATH="$HOME/.hq/bin:$PATH"
ok() { printf "OK       %s\n" "$1"; }
miss() { printf "MISSING  %s\n" "$1"; }
command -v node >/dev/null && ok "node $(node -v)" || miss "node"
command -v npm  >/dev/null && ok "npm $(npm -v)"   || miss "npm"
command -v git  >/dev/null && git --version >/dev/null 2>&1 && ok "$(git --version)" || miss "git"
command -v gh   >/dev/null && ok "gh $(gh --version | head -1 | awk '{print $3}')" || miss "gh (run tools/get-gh.sh)"
if command -v gh >/dev/null && gh auth status >/dev/null 2>&1; then ok "gh signed in"; else miss "gh sign-in"; fi
echo "INFO     vercel runs through npx (vercel@54.14.2), no install needed"
