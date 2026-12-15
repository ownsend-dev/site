#!/usr/bin/env bash
# Renders og/index.html to public/og.png (1200×630) with headless Chrome.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
"$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 \
  --screenshot="$root/public/og.png" "file://$root/og/index.html" 2>/dev/null
file "$root/public/og.png"
