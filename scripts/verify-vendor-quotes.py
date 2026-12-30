#!/usr/bin/env python3
"""Check src/data/vendor-quotes.json against the competitor-pages R1 acceptance criteria.

Structure checks (always):
  - the five vendors (wiz, cortex, orca, crowdstrike, defender) are present
  - each has 2 to 4 quotes, each with text, url and an ISO read_on date
  - every url sits on that vendor's own domain (no press, analyst or review sites)
  - Palo Alto naming statements come from Palo Alto domains
  - Wiz ownership statements come only from wiz.io or a Google-owned domain,
    or the file says none found
Verbatim checks (with --fetch): every quote and statement text appears on its
page, after HTML tags are stripped, entities unescaped and whitespace collapsed.

Usage: python3 scripts/verify-vendor-quotes.py [--fetch] [--save DIR]
Exit code 0 = all checks pass.
"""
import hashlib
import html
import json
import re
import sys
import urllib.request
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "src" / "data" / "vendor-quotes.json"

VENDOR_DOMAINS = {
    "wiz": ["wiz.io"],
    "cortex": ["paloaltonetworks.com"],
    "orca": ["orca.security"],
    "crowdstrike": ["crowdstrike.com"],
    "defender": ["microsoft.com"],
}
GOOGLE_DOMAINS = ["google", "blog.google", "abc.xyz", "google.com", "googleblog.com"]
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"


def on_domain(url, domains):
    host = urlparse(url).hostname or ""
    return any(host == d or host.endswith("." + d) for d in domains)


def norm(s):
    s = html.unescape(s)
    s = s.replace(" ", " ").replace("’", "'").replace("‘", "'")
    s = s.replace("“", '"').replace("”", '"')
    return re.sub(r"\s+", " ", s).strip()


def page_text(raw):
    raw = re.sub(r"(?is)<(script|style|noscript|svg|template)\b.*?</\1>", " ", raw)
    raw = re.sub(r"(?s)<[^>]+>", " ", raw)
    return norm(raw)


def main():
    fetch = "--fetch" in sys.argv
    save = None
    if "--save" in sys.argv:
        save = Path(sys.argv[sys.argv.index("--save") + 1])
        save.mkdir(parents=True, exist_ok=True)
    d = json.loads(DATA.read_text())
    fails, items = [], []
    date_re = re.compile(r"^\d{4}-\d{2}-\d{2}$")

    keys = [v["key"] for v in d["vendors"]]
    for k in VENDOR_DOMAINS:
        if k not in keys:
            fails.append(f"vendor missing: {k}")
    for v in d["vendors"]:
        n = len(v["quotes"])
        print(f"{v['key']}: {n} quotes")
        if not 2 <= n <= 4:
            fails.append(f"{v['key']}: {n} quotes, need 2 to 4")
        for q in v["quotes"]:
            for f in ("text", "url", "read_on"):
                if not q.get(f):
                    fails.append(f"{v['key']}: quote missing {f}")
            if not date_re.match(q.get("read_on", "")):
                fails.append(f"{v['key']}: bad read_on {q.get('read_on')}")
            if not on_domain(q["url"], VENDOR_DOMAINS.get(v["key"], [])):
                fails.append(f"{v['key']}: off-vendor url {q['url']}")
            items.append((v["key"], q))

    pa = d.get("naming", {}).get("palo_alto", {}).get("statements", [])
    if not pa:
        fails.append("Palo Alto naming statements missing")
    for s in pa:
        if not on_domain(s["url"], ["paloaltonetworks.com"]):
            fails.append(f"naming: off-vendor url {s['url']}")
        if not date_re.match(s.get("read_on", "")):
            fails.append("naming: bad read_on")
        items.append(("naming", s))

    own = d.get("ownership", {}).get("wiz", {})
    if own.get("found"):
        for s in own.get("statements", []):
            if not (on_domain(s["url"], ["wiz.io"]) or on_domain(s["url"], GOOGLE_DOMAINS)):
                fails.append(f"ownership: url not wiz.io or Google-owned {s['url']}")
            if not date_re.match(s.get("read_on", "")):
                fails.append("ownership: bad read_on")
            items.append(("ownership", s))
    elif "none found" not in json.dumps(own).lower():
        fails.append("ownership: neither statements nor 'none found'")

    if fetch:
        cache = {}
        for who, q in items:
            url = q["url"]
            if url not in cache:
                req = urllib.request.Request(url, headers={"User-Agent": UA})
                try:
                    raw = urllib.request.urlopen(req, timeout=40).read().decode("utf-8", "replace")
                except Exception as e:  # noqa: BLE001
                    fails.append(f"fetch failed {url}: {e}")
                    raw = ""
                cache[url] = page_text(raw)
                if save is not None and raw:
                    name = re.sub(r"[^a-z0-9]+", "_", url.lower()).strip("_")[:100] + "_" + hashlib.sha256(url.encode()).hexdigest()[:8]
                    (save / f"{name}.txt").write_text(cache[url])
            ok = norm(q["text"]) in cache[url]
            print(f"  {'OK ' if ok else 'MISSING'} [{who}] {q['text'][:70]}...")
            if not ok:
                fails.append(f"not verbatim on page: [{who}] {q['text'][:60]} ({url})")

    if fails:
        print("\nFAIL")
        for f in fails:
            print(" -", f)
        return 1
    print(f"\nPASS ({len(items)} quotes and statements checked{', verbatim against live pages' if fetch else ''})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
