#!/usr/bin/env python3
"""Writes public/sitemap.xml (gitignored) from the pages that are committed: every index.html under public/ that names
its own address in <link rel="canonical"> and is not marked noindex, each with the day it last changed. The build runs
it (npm run build), so a date is never typed by hand. The docs have their own sitemap, made by their build.

The day is the last commit that changed the page. A page not changed since this repository's first commit keeps the day
it had before (scripts/dates.json, carried over from where the site lived then). In a shallow clone git cannot tell, and
the pages get no date: none is better than a wrong one."""
import json
import re
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
ROOT = REPO / "public"
SITE = "https://ownsend.dev"


def git(*args: str) -> str:
    return subprocess.run(["git", "-C", str(REPO), *args], check=True, capture_output=True, text=True).stdout


def main() -> None:
    carried = json.loads((REPO / "scripts/dates.json").read_text(encoding="utf-8"))
    shallow = git("rev-parse", "--is-shallow-repository").strip() == "true"
    first = set() if shallow else set(git("rev-list", "--max-parents=0", "HEAD").split())
    rows = []
    for rel in git("ls-files", "--", "public").splitlines():
        page = REPO / rel
        if page.name != "index.html":
            continue
        s = page.read_text(encoding="utf-8")
        if re.search(r'<meta name="robots" content="[^"]*noindex', s):
            continue
        m = re.search(r'<link rel="canonical" href="([^"]+)"', s)
        path = "/" + page.parent.relative_to(ROOT).as_posix() + "/" if page.parent != ROOT else "/"
        if not m:
            sys.exit(f"{rel}: no canonical link (add one, or mark the page noindex)")
        if m.group(1) != SITE + path:
            sys.exit(f"{rel}: canonical is {m.group(1)}, expected {SITE + path}")
        day = None
        if not shallow:
            sha, day = git("log", "-1", "--format=%H %cs", "--", rel).split()
            if sha in first:
                day = carried.get(rel, day)
        rows.append((path, day))
    if not any(p == "/" for p, _ in rows):
        sys.exit("the home page is missing from the sitemap")
    rows.sort(key=lambda r: (r[0].count("/"), r[0]))
    body = "".join(f"  <url><loc>{SITE}{p}</loc>{f'<lastmod>{d}</lastmod>' if d else ''}</url>\n" for p, d in rows)
    out = ROOT / "sitemap.xml"
    out.write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{body}</urlset>\n', encoding="utf-8")
    print(f"sitemap.xml: {len(rows)} pages" + (", undated (shallow clone)" if shallow else f", newest {max(d for _, d in rows)}"))


if __name__ == "__main__":
    main()
