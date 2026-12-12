"""Summarise probe2 JSON into the B1/B2/B3/C counts. usage: python3 summarize2.py probe.json [retry.json] > summary.md"""
import json, sys
from collections import Counter, defaultdict

runs = json.load(open(sys.argv[1]))
if len(sys.argv) > 2:
    retry = {(r['path'], r['vp']): r for r in json.load(open(sys.argv[2]))}
    runs = [retry.get((r['path'], r['vp']), r) for r in runs]
    json.dump(runs, open(sys.argv[1].replace('.json', '-merged.json'), 'w'), indent=1)

FORMS = {'/start-free', '/start-free/thanks', '/request-demo', '/company/contact', '/partners', '/audit-scan'}
ok = [r for r in runs if not r.get('error')]
pages = sorted({r['path'] for r in runs})
by = defaultdict(dict)
for r in ok:
    by[r['path']][r['vp']] = r

def n_pages(pred, vp):
    return sum(1 for p in pages if vp in by[p] and pred(by[p][vp]))

def denom(vp):
    return sum(1 for p in pages if vp in by[p])

out = []
P = out.append
P(f"runs: {len(runs)}, errors: {len(runs) - len(ok)}; pages: {len(pages)}")
for vp in ('s375', 'm375', 'd1440'):
    d = denom(vp)
    if not d: continue
    hs = [by[p][vp]['fold']['banner']['h'] for p in pages if vp in by[p] and by[p][vp]['fold'].get('banner')]
    P(f"\n## {vp} ({d} pages)")
    P(f"B1 banner shown: {n_pages(lambda r: bool(r['fold'].get('banner')), vp)} of {d}; height px min/max: {min(hs) if hs else '-'} / {max(hs) if hs else '-'}")
    P(f"B1 banner covers any main control: {n_pages(lambda r: len(r['fold']['controlsUnderBanner']) > 0, vp)} of {d}")
    P(f"B1 banner covers a CTA (styled button/link): {n_pages(lambda r: len(r['fold']['ctasUnderBanner']) > 0, vp)} of {d}")
    P(f"B1 first CTA fully in first viewport above banner: {n_pages(lambda r: r['fold']['heroCtaAboveBanner'] is True, vp)} of {n_pages(lambda r: r['fold']['heroCtaAboveBanner'] is not None, vp)} pages that have a CTA")
    if vp == 's375':
        continue
    P(f"B2 launcher rendered while the strip shows (first visit): {n_pages(lambda r: r['fold']['chatRendered'] and bool(r['fold'].get('banner')), vp)} of {d}")
    P(f"B2 launcher rendered after the choice on form pages: {sorted(p for p in FORMS if vp in by.get(p, {}) and by[p][vp].get('scrollCollisions', {}).get('rendered'))}")
    P(f"B2 launcher hidden under banner at its centre: {n_pages(lambda r: r['fold'].get('chatTopAtCenter') == 'banner', vp)} of {d}")
    P(f"B2 launcher overlaps a banner button: {n_pages(lambda r: len(r['fold'].get('chatOverBannerControl', [])) > 0, vp)} of {d}")
    P(f"B2 launcher covers a control during scroll sweep: {n_pages(lambda r: r.get('scrollCollisions', {}).get('coveredCount', 0) > 0, vp)} of {d}")
    P(f"B2 launcher rendered on contact-form pages: {sorted(p for p in FORMS if vp in by.get(p, {}) and by[p][vp]['fold']['chatRendered'])}")
    steps = sum(r.get('scrollCollisions', {}).get('steps', 0) for p in pages for v, r in by[p].items() if v == vp)
    faded = sum(r.get('scrollCollisions', {}).get('fadedSteps', 0) for p in pages for v, r in by[p].items() if v == vp)
    P(f"B2 sweep steps: {steps}, faded steps: {faded}")
    sr = lambda r: any(v['id'] == 'scrollable-region-focusable' for v in r['axe']['violations'])
    P(f"B3 axe scrollable-region-focusable: {n_pages(sr, vp)} of {d}")
    lit = lambda r: any(v['id'] == 'link-in-text-block' for v in r['axe']['violations'])
    P(f"C-2 axe link-in-text-block: {n_pages(lit, vp)} of {d}")
    P(f"C-3 skip link present and target exists: {n_pages(lambda r: bool(r['fold'].get('skip')) and r['fold']['skip']['targetExists'], vp)} of {d}")
    if vp == 'm375':
        P(f"C-5 tap targets under 24 px without spacing: {n_pages(lambda r: r.get('taps', {}).get('under24Fail', 0) > 0, vp)} of {d}")
    wc = lambda r: not any(v['wcag'] for v in r['axe']['violations'])
    P(f"axe WCAG-clean (wcag2a..wcag22aa): {n_pages(wc, vp)} of {d}")
    tot = Counter()
    for p in pages:
        if vp in by[p]:
            for v in by[p][vp]['axe']['violations']:
                tot[(v['id'], 'wcag' if v['wcag'] else 'bp')] += 1
    P("axe rules (pages): " + ", ".join(f"{k[0]}[{k[1]}]={c}" for k, c in tot.most_common()))
    P(f"C-6 overflow pages: {n_pages(lambda r: r['fold']['scrollWidth'] > r['fold']['vw'], vp)}; console errors: {n_pages(lambda r: bool(r['console'] or r['pageErrors']), vp)}; failed/bad requests: {n_pages(lambda r: bool(r['failed'] or r['bad']), vp)}")

# consent: third-party requests before/after
P("\n## Consent (third-party requests)")
before = Counter(u.split('?')[0] for r in ok for u in r['requestsBeforeConsent'])
P(f"before any choice: {dict(before) or 'none'}")
for ch in ('Accept', 'Decline'):
    after = Counter(u.split('?')[0] for r in ok if r.get('choice') == ch and r.get('chose') for u in r['requestsAfterConsent'])
    P(f"after {ch}: {dict(after) or 'none'}")
gb = sum(1 for r in ok if r['storageBefore']['gtagScript'])
P(f"gtag script present before choice: {gb} of {len(ok)} runs; dataLayer before choice non-null: {sum(1 for r in ok if r['storageBefore']['dataLayer'] is not None)}")

P("\n## Per-page detail (375 controls under banner | 1440 controls under banner | sweep hits 375 / 1440)")
for p in pages:
    m, d = by[p].get('m375'), by[p].get('d1440')
    f = lambda r, k: (r['fold'][k] if r else 'ERR')
    s = lambda r: (r.get('scrollCollisions', {}).get('coveredTargets', []) if r else 'ERR')
    P(f"- {p}: {f(m, 'controlsUnderBanner')} | {f(d, 'controlsUnderBanner')} | {s(m)} / {s(d)}")
print("\n".join(out))
