#!/bin/sh
# Bubbles installer for macOS and Linux
#   curl -fsSL https://raw.githubusercontent.com/oobi865/bubbles/main/install.sh | sh
set -e
REPO="oobi865/bubbles"
VER="1.3.0"
DIR="$HOME/.bubbles/bin"
echo ""
echo "  Installing Bubbles $VER  c:"
if command -v node >/dev/null 2>&1; then
  mkdir -p "$DIR"
  curl -fsSL "https://raw.githubusercontent.com/$REPO/main/cli/bubbles-code.js" -o "$DIR/bubbles-code"
  chmod +x "$DIR/bubbles-code"
  grep -q '.bubbles/bin' "$HOME/.zshrc" 2>/dev/null || echo 'export PATH="$HOME/.bubbles/bin:$PATH"' >> "$HOME/.zshrc"
  echo "  Bubbles Code installed. Open a new terminal and run: bubbles-code"
else
  echo "  Skipped Bubbles Code: it needs Node.js 18+ (https://nodejs.org)"
fi
if [ "$(uname)" = "Darwin" ] && [ "${BUBBLES_APP:-1}" = "1" ]; then
  TMP="$(mktemp -d)"
  echo "  Downloading Bubbles.app"
  curl -fsSL "https://github.com/$REPO/releases/download/v$VER/Bubbles-$VER-mac.zip" -o "$TMP/Bubbles.zip"
  ditto -x -k "$TMP/Bubbles.zip" "$TMP"
  rm -rf "/Applications/Bubbles.app"
  mv "$TMP/Bubbles.app" "/Applications/Bubbles.app"
  xattr -cr "/Applications/Bubbles.app" 2>/dev/null || true
  rm -rf "$TMP"
  echo "  Bubbles.app installed in Applications"
  open "/Applications/Bubbles.app" || true
fi
