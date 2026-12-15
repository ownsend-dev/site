#!/usr/bin/env python3
"""Writes the site's shared header and footer into every page of public/, between <!-- site-chrome:header --> and
<!-- site-chrome:footer --> markers, and makes sure each page loads chrome.css and chrome.js. A page marked <!-- site-chrome:none --> is left alone. Run it after changing the
menu or the footer:  python3 scripts/site-chrome.py   (it rewrites only what differs; --check fails if anything would)."""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "public"
REPO = "https://github.com/ownsend-dev/ownsend"
LOGO = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><rect x="3" y="7" width="26" height="18" rx="3"/><path d="M4 9l12 9 12-9"/></svg>'
GH = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="currentColor"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>'
CURRENT = ' aria-current="page"'
MENU = [("/#features", "Features"), ("/#cost", "Pricing"), ("/#install", "Install"), ("/docs/", "Docs"), ("/#faq", "Questions")]
FOOT = [("/changelog/", "Changelog"), ("/docs/", "Docs"), ("/docs/api/", "API reference"), ("/guides/send-email-from-cloudflare-workers/", "Guides"),
        ("/vs/resend/", "vs Resend"), ("/vs/", "All comparisons"), ("/privacy/", "Privacy"), ("/terms/", "Terms")]


def header(path: str) -> str:
    links = "".join(f'<a href="{h}"{CURRENT if h == path else ""}>{t}</a>' for h, t in MENU)
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="top">
  <div class="wrap">
    <a class="logo" href="/">{LOGO}Ownsend</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
    <nav class="menu" id="menu" aria-label="Main">{links}<a class="gh" href="{REPO}">{GH}GitHub</a></nav>
  </div>
</header>"""


def footer(path: str) -> str:
    links = "".join(f'<a href="{h}"{CURRENT if h == path else ""}>{t}</a>' for h, t in FOOT)
    return f"""<footer class="site">
  <div class="wrap">
    <span>Ownsend is open source · <a href="{REPO}">source</a> · <a href="https://amenophis.dev">amenophis.dev</a></span>
    <nav aria-label="Footer">{links}</nav>
  </div>
</footer>"""


HEAD = ('<script>document.documentElement.className = "js";</script>\n<link rel="stylesheet" href="/chrome.css">\n'
        '<script src="/chrome.js" defer onerror="document.documentElement.className = \'no-js\'"></script>\n')
HEAD_RE = re.compile(r'<script>document\.documentElement\.className = "js";</script>\n|<link rel="stylesheet" href="/chrome\.css">\n'
                     r'|<script src="/chrome\.js"[^>]*></script>\n')


def render(page: Path, s: str) -> str:
    if "<!-- site-chrome:none" in s:  # a page that stands alone (the installer)
        return s
    rel = "/" + page.relative_to(ROOT).as_posix()
    path = rel[: -len("index.html")] if rel.endswith("/index.html") else rel
    for name, block in (("header", header(path)), ("footer", footer(path))):
        pat = re.compile(rf"<!-- site-chrome:{name} -->.*?<!-- /site-chrome:{name} -->", re.S)
        if not pat.search(s):
            raise SystemExit(f"{rel}: no <!-- site-chrome:{name} --> markers")
        s = pat.sub(lambda _: f"<!-- site-chrome:{name} -->\n{block}\n<!-- /site-chrome:{name} -->", s)
    # Exactly one copy of the head lines, in front of the page's first stylesheet: missing or doubled ones are put right.
    s = HEAD_RE.sub("", s)
    s, n = re.subn(r'(<link rel="stylesheet")', lambda m: HEAD + m.group(1), s, count=1)
    if not n:
        raise SystemExit(f"{rel}: no stylesheet link to put the site chrome before")
    s = re.sub(r"<html lang=\"en\"(?: class=\"[^\"]*\")?>", '<html lang="en" class="no-js">', s, count=1)
    return s


def main() -> None:
    check = "--check" in sys.argv
    stale = []
    for page in sorted(ROOT.rglob("*.html")):
        # the docs, which docs/ (Astro) builds into public/docs/ with its own header and footer
        if page.relative_to(ROOT).parts[0] == "docs":
            continue
        s = page.read_text()
        out = render(page, s)
        if out != s:
            stale.append(page.relative_to(ROOT).as_posix())
            if not check:
                page.write_text(out)
    if check and stale:
        raise SystemExit("site chrome out of date: " + ", ".join(stale) + " (run python3 scripts/site-chrome.py)")
    print(("would rewrite " if check else "rewrote ") + (", ".join(stale) or "nothing"))


if __name__ == "__main__":
    main()
