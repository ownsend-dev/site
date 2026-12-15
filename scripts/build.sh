#!/usr/bin/env bash
# Builds what gets deployed into public/: the docs (docs/, Astro) with llms.txt, and the sitemap. Cloudflare runs it on
# every push to main before deploying; run it yourself to see the whole site locally (then npm run dev).
#   npm run build                 # everything
#   OFFLINE=1 npm run build       # without asking GitHub and the installer whether the announced release exists
# Stops before anything is deployed if the pages' shared header is stale, if the announced release is not really out,
# or if the docs do not build.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
cd "$here"

python3 scripts/site-chrome.py --check
python3 scripts/check-announcement.py ${OFFLINE:+--offline}
v="$(python3 -c 'import json; print(json.load(open("public/version.json"))["version"])')"

# Dates in the sitemaps come from the history: ask for all of it where the checkout was made shallow.
if [ "$(git rev-parse --is-shallow-repository 2>/dev/null || echo false)" = "true" ]; then
  if git fetch --quiet --unshallow 2>/dev/null; then echo "history: the checkout was shallow, the rest was fetched"
  else echo "note: shallow checkout, and the full history could not be fetched: the sitemaps carry no dates" >&2; fi
else
  echo "history: full"
fi

( cd docs && npm ci --no-audit --no-fund >/dev/null && OWNSEND_VERSION="$v" npm run build >/dev/null ) || { echo "the docs did not build (cd docs && npm ci && npm run build)" >&2; exit 1; }
for f in docs/index.html docs/api/send/index.html docs/sdks/typescript/index.html docs/sdks/go/index.html docs/404.html docs/sitemap-index.xml llms.txt llms-full.txt; do
  [ -s "public/$f" ] || { echo "the docs build made no public/$f" >&2; exit 1; }
done
grep -q ">v$v<" public/docs/index.html || { echo "the docs do not say v$v" >&2; exit 1; }
echo "docs: built for $v"

python3 scripts/sitemap.py
