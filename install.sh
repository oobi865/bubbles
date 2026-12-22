#!/bin/sh
# Bubbles installer for macOS and Linux
#   curl -fsSL https://raw.githubusercontent.com/oobi865/bubbles/main/install.sh | sh
set -e
REPO="oobi865/bubbles"
VER="1.3.0"
DIR="$HOME/.bubbles/bin"
APP="/Applications/Bubbles.app"
mkdir -p "$DIR"
echo ""
echo "  Installing Bubbles $VER  c:"
if [ "$(uname)" = "Darwin" ] && [ "${BUBBLES_APP:-1}" = "1" ]; then
  TMP="$(mktemp -d)"
  echo "  Downloading Bubbles.app"
  curl -fsSL "https://github.com/$REPO/releases/download/v$VER/Bubbles-$VER-mac.zip" -o "$TMP/Bubbles.zip"
  ditto -x -k "$TMP/Bubbles.zip" "$TMP"
  rm -rf "$APP"
  mv "$TMP/Bubbles.app" "$APP"
  xattr -cr "$APP" 2>/dev/null || true
  rm -rf "$TMP"
  echo "  Bubbles.app installed in Applications"
fi
curl -fsSL "https://raw.githubusercontent.com/$REPO/main/cli/bubbles-code.js" -o "$DIR/bubbles-code.js"
cat > "$DIR/bubbles-code" <<'EOF'
#!/bin/sh
JS="$HOME/.bubbles/bin/bubbles-code.js"
if command -v node >/dev/null 2>&1; then exec node "$JS" "$@"; fi
APP="/Applications/Bubbles.app/Contents/MacOS/Bubbles"
if [ -x "$APP" ]; then ELECTRON_RUN_AS_NODE=1 exec "$APP" "$JS" "$@"; fi
echo "Bubbles Code needs the Bubbles app or Node.js (https://nodejs.org)"; exit 1
EOF
chmod +x "$DIR/bubbles-code"
for rc in "$HOME/.zshrc" "$HOME/.bashrc"; do
  grep -q '.bubbles/bin' "$rc" 2>/dev/null || echo 'export PATH="$HOME/.bubbles/bin:$PATH"' >> "$rc"
done
echo "  Bubbles Code installed. Open a new terminal and run: bubbles-code"
[ -d "$APP" ] && open "$APP" || true
echo ""
