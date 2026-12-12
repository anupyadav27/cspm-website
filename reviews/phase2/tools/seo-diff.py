"""SEO no-regression diff (phase 2). usage: python3 seo-diff.py before.json after.json [summary.md]

Prints, per field, how many URLs differ out of the total, then a compact diff per differing URL.
Exact fields: status, title, description, robots, canonical, og*, h1, jsonld. Main text: word-level unified diff
(at most 15 lines per URL). Header and footer internal URL sets: added and removed, aggregated site-wide.
"""
import difflib
import json
import sys
from collections import Counter

before = json.load(open(sys.argv[1]))["pages"]
after = json.load(open(sys.argv[2]))["pages"]
summary_path = sys.argv[3] if len(sys.argv) > 3 else None

EXACT = ["status", "title", "description", "robots", "canonical", "ogTitle", "ogDescription", "ogUrl", "h1", "jsonld"]
TEXT = ["mainText", "headerText", "footerText"]
paths = sorted(set(before) | set(after))
total = len(paths)
out = []
P = out.append

missing = [p for p in paths if p not in before or p not in after]
P(f"# SEO diff: {sys.argv[1]} -> {sys.argv[2]}")
P(f"URLs: {total}; only in one crawl: {len(missing)} {missing[:10]}")
errs = [p for p in paths if (before.get(p, {}).get("error") or after.get(p, {}).get("error"))]
P(f"crawl errors: {len(errs)} {errs[:10]}")

counts = {}
details = {}
for f in EXACT + TEXT + ["mainInternalLinks"]:
    diff = [p for p in paths if p in before and p in after and before[p].get(f) != after[p].get(f)]
    counts[f] = diff
    details[f] = diff

P("\n## Fields that differ (URLs out of total)")
for f, d in counts.items():
    P(f"- {f}: {len(d)} of {total}")

for f in EXACT:
    if counts[f]:
        P(f"\n## {f}")
        for p in counts[f][:40]:
            P(f"- {p}\n  before: {json.dumps(before[p].get(f))[:400]}\n  after:  {json.dumps(after[p].get(f))[:400]}")
        if len(counts[f]) > 40:
            P(f"- ... {len(counts[f]) - 40} more")

P("\n## mainText (word-level, 15 lines per URL)")
for p in counts["mainText"][:80]:
    a = (before[p].get("mainText") or "").split(" ")
    b = (after[p].get("mainText") or "").split(" ")
    lines = [l for l in difflib.unified_diff(a, b, lineterm="", n=2) if not l.startswith(("---", "+++"))]
    P(f"- {p} ({len(lines)} diff lines)")
    for l in lines[:15]:
        P(f"    {l}")
if len(counts["mainText"]) > 80:
    P(f"- ... {len(counts['mainText']) - 80} more")

for f in ("headerLinks", "footerLinks"):
    added, removed = Counter(), Counter()
    for p in paths:
        if p in before and p in after:
            b, a = set(before[p].get(f) or []), set(after[p].get(f) or [])
            for u in a - b:
                added[u] += 1
            for u in b - a:
                removed[u] += 1
    union_b = set().union(*[set(before[p].get(f) or []) for p in before])
    union_a = set().union(*[set(after[p].get(f) or []) for p in after])
    P(f"\n## {f} (site-wide union: {len(union_b)} before, {len(union_a)} after)")
    P(f"removed from the site-wide set: {sorted(union_b - union_a)}")
    P(f"added to the site-wide set: {sorted(union_a - union_b)}")
    P(f"per-page removals (URL: pages): {dict(removed.most_common(30))}")
    P(f"per-page additions (URL: pages): {dict(added.most_common(30))}")

text = "\n".join(out)
print(text)
if summary_path:
    open(summary_path, "w").write(text + "\n")
