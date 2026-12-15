#!/usr/bin/env python3
"""public/version.json is what every installed Ownsend reads once a day to learn that a release is out. This refuses a
version.json that announces something people cannot get yet:
  - the changelog has that version's section, and version.json points at it;
  - the application's latest published release (github.com/ownsend-dev/ownsend) is that version or a newer one;
  - the installer (install.ownsend.dev) installs that version or a newer one.
A release is published only after the installer has it, so the second implies the third; both are asked anyway.
  python3 scripts/check-announcement.py            # all of it
  python3 scripts/check-announcement.py --offline  # only what the files say"""
import json
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RELEASES = "https://github.com/ownsend-dev/ownsend/releases/latest"
INSTALLER = "https://install.ownsend.dev/install/version"


def fail(msg: str) -> None:
    sys.exit(f"announcement: {msg}")


def parts(v: str) -> tuple[int, ...]:
    if not re.fullmatch(r"\d+\.\d+\.\d+", v):
        fail(f"{v!r} is not a version X.Y.Z")
    return tuple(int(x) for x in v.split("."))


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


def latest_release() -> str:
    """The tag GitHub's "latest release" address redirects to: only a published release gets there."""
    try:
        urllib.request.build_opener(NoRedirect).open(urllib.request.Request(RELEASES, method="HEAD"), timeout=20)
    except urllib.error.HTTPError as e:
        m = re.search(r"/releases/tag/v(\d+\.\d+\.\d+)$", e.headers.get("Location") or "")
        if e.code in (301, 302) and m:
            return m.group(1)
        fail(f"{RELEASES} answered {e.code} without a release to go to")
    except OSError as e:
        fail(f"could not reach {RELEASES}: {e}")
    fail(f"{RELEASES} did not redirect to a release")


def installer_version() -> str:
    try:
        with urllib.request.urlopen(urllib.request.Request(INSTALLER, headers={"User-Agent": "ownsend-site-build"}), timeout=20) as r:
            return str(json.load(r).get("version") or "")
    except (OSError, ValueError) as e:
        fail(f"could not read {INSTALLER}: {e}")


def main() -> None:
    j = json.loads((ROOT / "public/version.json").read_text(encoding="utf-8"))
    v = str(j.get("version") or "")
    want = parts(v)
    anchor = "v" + v.replace(".", "-")
    if j.get("changelog_url") != f"https://ownsend.dev/changelog/#{anchor}":
        fail(f"version.json's changelog_url is {j.get('changelog_url')!r}, expected https://ownsend.dev/changelog/#{anchor}")
    if not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(Z|[+-]\d\d:\d\d)", str(j.get("released_at") or "")):
        fail(f"version.json's released_at is {j.get('released_at')!r}, expected a date and time with its offset")
    if f'id="{anchor}"' not in (ROOT / "public/changelog/index.html").read_text(encoding="utf-8"):
        fail(f"the changelog has no section {anchor} (public/changelog/index.html)")
    if "--offline" in sys.argv:
        print(f"announcement: {v}, changelog section present (release and installer not asked)")
        return
    rel = latest_release()
    if parts(rel) < want:
        fail(f"version.json announces {v}, but the latest published release is {rel}: publish the release first")
    inst = installer_version()
    if parts(inst) < want:
        fail(f"version.json announces {v}, but the installer installs {inst}")
    print(f"announcement: {v} (latest release {rel}, installer {inst})")


if __name__ == "__main__":
    main()
