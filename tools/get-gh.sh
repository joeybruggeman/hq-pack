#!/bin/bash
# Downloads the GitHub command line tool into ~/.hq/bin. No admin password needed.
set -e
V=2.92.0
OS=$(uname -s); ARCH=$(uname -m)
case "$OS-$ARCH" in
  Darwin-arm64) F="gh_${V}_macOS_arm64.zip" ;;
  Darwin-x86_64) F="gh_${V}_macOS_amd64.zip" ;;
  Linux-x86_64) F="gh_${V}_linux_amd64.tar.gz" ;;
  Linux-aarch64|Linux-arm64) F="gh_${V}_linux_arm64.tar.gz" ;;
  *) echo "Unsupported system: $OS $ARCH. On Windows run: winget install --id GitHub.cli"; exit 1 ;;
esac
TMP=$(mktemp -d)
curl -fsSL "https://github.com/cli/cli/releases/download/v${V}/${F}" -o "$TMP/$F"
cd "$TMP"
case "$F" in *.zip) unzip -q "$F" ;; *) tar -xzf "$F" ;; esac
mkdir -p "$HOME/.hq/bin"
cp "${F%.zip}"/bin/gh "$HOME/.hq/bin/gh" 2>/dev/null || cp "${F%.tar.gz}"/bin/gh "$HOME/.hq/bin/gh"
chmod +x "$HOME/.hq/bin/gh"
rm -rf "$TMP"
echo "gh installed in $HOME/.hq/bin/gh"
"$HOME/.hq/bin/gh" --version | head -1
