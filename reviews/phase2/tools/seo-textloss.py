"""Classify main-text diffs: words that left the rendered main text, and whether they remain in the server HTML.
usage: python3 seo-textloss.py before.json after.json BASE out.md"""
import json, sys, re, html, urllib.request
from collections import Counter
b = json.load(open(sys.argv[1]))['pages']
a = json.load(open(sys.argv[2]))['pages']
BASE = sys.argv[3]
tok = lambda t: [w.lower() for w in re.findall(r"[A-Za-z0-9][A-Za-z0-9'’.%+/-]*", t or "")]
rows = []; total_lost = 0; total_unrecovered = 0
for p in sorted(b):
    if p not in a: continue
    bw, aw = Counter(tok(b[p].get('mainText'))), Counter(tok(a[p].get('mainText')))
    lost = bw - aw
    if not lost: rows.append((p, 0, 0, [])); continue
    try:
        src = urllib.request.urlopen(BASE + p, timeout=30).read().decode('utf-8', 'ignore')
    except Exception as e:
        src = ''
    body = src.split('<main', 1)[-1].split('</main>', 1)[0]
    body = re.sub(r'<script[\s\S]*?</script>', ' ', body)
    text = html.unescape(re.sub(r'<[^>]+>', ' ', body))
    hw = Counter(tok(text))
    unrecovered = +Counter({w: n - max(0, min(n, hw[w] - aw[w])) for w, n in lost.items()})
    total_lost += sum(lost.values()); total_unrecovered += sum(unrecovered.values())
    rows.append((p, sum(lost.values()), sum(unrecovered.values()), unrecovered.most_common(25)))
with open(sys.argv[4], 'w') as f:
    f.write(f"# Main-text words lost from rendered text, and whether they remain in the server HTML of <main>\n\n")
    f.write(f"Pages: {len(rows)}; words leaving rendered main text: {total_lost}; of those not in the after HTML at all: {total_unrecovered}\n\n")
    f.write("| Page | words leaving rendered text | not in HTML | the unrecovered words (top 25) |\n|---|---|---|---|\n")
    for p, l, u, ws in sorted(rows, key=lambda r: -r[2]):
        if l: f.write(f"| {p} | {l} | {u} | {' '.join(f'{w}x{n}' if n > 1 else w for w, n in ws)} |\n")
print(total_lost, total_unrecovered)
