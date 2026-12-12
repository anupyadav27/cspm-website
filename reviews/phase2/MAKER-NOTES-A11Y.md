# Phase 2 accessibility must-fixes: maker notes

**Task:** website rebuild phase 2, Release 2 (EXEC-TASK-f7d702598c, tier T2).
**Seat:** Frontend Engineer, maker (`app-frontend`). **Model:** claude-opus-5-5. **Builder run:** EXEC-AGENT-RUN-93d29f051c56.
**Branch:** `redesign/r2-phase2-templates`, cut from `886dc72`. Not pushed, not deployed.
**Scope:**
- **Built:** B1 consent strip, B2 chat launcher, B3 scrollers, C-3 skip link, C-2 prose links, C-5 tap targets.
- **Aligned to** `reviews/phase2/SPEC.md` sections 5, 6.1, 6.2, 7.1, 8.1 and 8.2, plus the session lead's decisions of 12 Dec.
- **Not touched:** Navbar, Footer, SectionHeader, ComicFaq and the template layouts.

## Results (57-page sample, the review 04 list)

**How it was measured:**
- **Viewports:** 1440x900, 375x812 and 375x667 (fold only).
- **Runs:** fresh first-visit contexts, 171 per run, 0 errors.
- **Before:** the same probe run on a build of `886dc72`.
- **After:** a build of this commit.

| Check | Before, 375 / 1440 | After, 375 / 1440 | Target |
|---|---|---|---|
| B1 strip height | 190 / 87 px | **96 / 64 px** | at most 100 at 375 |
| B1 strip covers any main control | 30 / 24 of 57 | 23 / 23 of 57 | |
| B1 strip covers a CTA (styled button or link) | 19 / 8 of 57 | 13 / 7 of 57 | 0 (see open item 1) |
| B1 first CTA fully above the strip | 5 / 34 of 56 | 12 / 35 of 56 | all |
| B1, 375x667: covers a CTA / first CTA above it | 13 / 0 of 56 | 13 / 1 of 56 | |
| B1 requests to Google before any choice | 0 of 171 runs | **0 of 171** | 0 |
| B2 launcher covers a control during the sweep | 47 / 21 of 57 | **0 / 0 of 57** | 0 |
| B2 launcher hidden under the banner | 57 / 57 of 57 | **0 / 0** (not rendered while the strip shows) | 0 |
| B2 launcher on contact-form pages | rendered on all 6 | **absent on all 6** | absent |
| B3 axe `scrollable-region-focusable` | 13 / 2 of 57 | **0 / 0 of 57** | 0 |
| C-2 axe `link-in-text-block` | 15 / 15 of 57 | **0 / 0 of 57** | 0 |
| C-3 skip link first and its target exists | 0 / 0 of 57 | **57 / 57 of 57** | all |
| C-5 tap targets under 24 px without spacing, at 375 | 3 of 57 | **0 of 57** | 0 |
| axe WCAG-clean pages (wcag2a to wcag22aa) | 30 / 34 of 57 | **53 / 49 of 57** | 57 |
| Horizontal overflow; console errors | 0; 0 | 0; 0 | 0 |

- **What still fails axe WCAG:** `color-contrast`, on 4 of 57 pages at 375 and 8 of 57 at 1440. These are the same pages and nodes as before: 8 px and 11 px text inside the HTML console mockups (review 04, findings L5 and M2).
- **Best-practice only:**
  - `landmark-unique` at 1440 on 20 of 57 pages. These are the desktop and mobile `<nav>` in Navbar, which is out of my lane; 0 at 375.
  - `empty-table-header` on 3 of 57 pages and `heading-order` on 2 of 57 pages, as before.
- **Failed requests at 375 (57 runs):** all are `net::ERR_ABORTED` Google Analytics beacons after Accept, cut off when the probe closes the browser context. The baseline shows the same artifact. They are not site errors.

**Probe method change (applied to both columns):**
- `html { scroll-behavior: smooth }` made the review 04 sweep sample positions mid-animation.
- The sweep now scrolls with `behavior: 'instant'` and waits 250 ms per step.
- The target set adds the SPEC 6.2 targets (iframe, `video[controls]`, `[role=link]`, `[tabindex]` of 0 or more).
- The original smooth-scroll baseline is kept as `baseline/probe.json`; it shows the same picture (sweep 49 / 19 of 57).

## B1: consent strip (`ConsentBanner.tsx`, `lib/consent.ts`, `lib/analytics.ts`)

**Unchanged:**
- the storage key `onam.analytics-consent.v1`;
- `null` means not asked;
- GA4 is injected only by `loadAnalytics()` after "granted";
- nothing is server-rendered into the head;
- Decline and Accept carry the same size, style and weight, with Decline first.

**Changed (SPEC 5):**
- **Shape:** a full-width strip on paper with a 1 px top rule. It is 96 px at 375 (sentence on one line, then the privacy link and two 44 px buttons) and one 64 px row from 768 px.
- **Markup:** `<section aria-label="Cookie choice">`, a non-modal region. It sits in the DOM right after the skip link.
- **Focus after a choice:** if focus was inside the strip, it moves to `#main`.
- **While it shows:**
  - `<html>` gets `data-consent-open` and `--consent-h`;
  - `body` is padded by that height, so the last content scrolls clear of it.
- **Reopen:** `openConsentSettings()` reopens the strip with a line "Current choice: Accepted" or "Declined". The footer's "Cookie settings" button should call it (footer phase).
- **Withdrawal:** switching from granted to Decline calls `withdrawAnalytics()`. It sets `ga-disable-G-9PBXSJ69NH` and expires `_ga` and `_ga_9PBXSJ69NH` on the host and on the parent domain.

**Wording:** the SPEC's placeholder. "Google Analytics loads only if you agree." at 375, and "…; decline and nothing loads." from 768. Wording sign-off is for `mkt-writer` and `sme-compliance`.

**What fires, before and after consent** (171 runs; network log in `after/probe.json`, check script `tools/wd.mjs`):

| Moment | Third-party requests | Cookies | `window.dataLayer` |
|---|---|---|---|
| First visit, before any choice | YouTube thumbnails only (`i.ytimg.com`, video posters on platform pages; as before) | none | absent |
| After Decline | none | none | absent |
| After Accept | `googletagmanager.com/gtag/js`, `google-analytics.com/g/collect` | `_ga`, `_ga_9PBXSJ69NH` | present |
| After Accept, then reopen and Decline | no further hits (`ga-disable` true) | none (both expired) | present (page view only) |
| Reload after withdrawal | 0 requests to Google domains; stored "denied" | none | absent |

**Not measured:**
- the YouTube thumbnail requests before consent (they load from `i.ytimg.com`, a Google domain). This was true before as well. `sme-compliance` should rule on it.

## B2: chat launcher (`TalkToUs.tsx`)

**Not rendered (SPEC 6.1):**
- on `/start-free` and everything under it, `/request-demo`, `/company/contact`, `/partners`, and `/audit-scan` (session lead's decision);
- while the consent strip is unanswered;
- while `<html data-nav-drawer-open>` is set (the header maker sets this attribute);
- before mount.

It still records the visit for lead attribution on every page.

**Never over a control (SPEC 6.2):**
- **Check:** the closed button's box, grown by 8 px, is compared with every visible target. It runs on scroll (one rAF), on resize, on a ResizeObserver of `body` and on route change. The 800 ms poll is gone.
- **On a hit:** it fades for 120 ms, then becomes `visibility: hidden` and `inert`. It returns 150 ms after the last hit.
- **Exceptions:** it never yields while it has focus or its panel is open.

**Not done (SPEC 6.3, the visual restyle):** the square button, MessageMark, removing the four-point star `Mark`, the panel's focus management, Escape and form-field states. These are left for the launcher's visual pass.

## B3: scrollers

**`components/site/ledger/ScrollRegion.tsx`:**
- It is `role="region"`, `tabIndex={0}` and carries a required label.
- While the content overflows, it shows a 1 px right rule and an aria-hidden "Scroll for more ->" hint (ResizeObserver).
- The brand focus outline comes from `[data-scroll-region]:focus-visible`.
- `scrollRegion(label)` gives the same attributes to elements that cannot be wrapped. Code `<pre>` blocks use it; the OpsUi `role="img"` mockups get only `tabIndex` and the attribute, keeping their image role.

**Applied in 14 files:**
- **Shared components:** Prose tables (labelled by the nearest heading) and code blocks, CoverageMatrix, CiemExtra, SecurityHome (console mock and comparison), LensMap.
- **Pages:** pricing, learn index, trust (2), onam-ai, onam-ai/architecture (4), audit-scan, scenarios (labelled per scenario), data-security, government.

**Left as they are:**
- the 4 tables inside the SecurityHome console views, which sit inside `aria-hidden`; making them focusable would break `aria-hidden-focus`;
- Navbar's drawer, ProductPageTemplate's anchor bar and the docs sidebar. These contain links, so axe passes; SPEC 7.3 moves them to `ScrollRegion` in the header and template work.

`LedgerTable` (SPEC 7.2) is not built here.

## C-3, C-2, C-5

- **C-3:** `SkipLink.tsx`, "Skip to main content", is rendered first in `RootComponent`. Its target `SiteLayout` `<main id="main" tabIndex={-1}>` exists once per page. Keyboard check: the first Tab reaches it at 8,8; Enter puts focus on `MAIN#main`.
- **C-2:**
  - the `.ledger-prose` rule (underline 1 px, offset 3 px, 2 px on hover, brand outline on focus), scoped to plain links in `p`, `li`, `td` and `blockquote`;
  - the `.ledger-link` class, used by Prose's link renderer and by the running-text links on `/start-free` and `/start-free/thanks`.
- **C-5:**
  - the home hero "How it fits together" link and the learn-article author byline get `min-h-6`;
  - the strip's privacy link at 375 is 44 px tall.

## Gates run (commands and results)

| Gate | Command | Result |
|---|---|---|
| Types | `npx tsc --noEmit -p .` | exit 0 |
| Tests | `npm test` | 133 passed, 0 failed (`after/test.log`) |
| Build with facts, sitemap and social gates and the bundle gate | `NITRO_PRESET=node-server npm run build` | exit 0. The entry is 125.1 KB gzipped against the 200 KB budget; PASS (`after/build.log`). The build rewrote `public/sitemap.xml` (lastmod dates); that was reverted, not committed. |
| Lint, touched files | `npx eslint <changed files>` | 651 errors after against 659 before on the same files. All are existing Prettier formatting; 0 on changed lines. |
| Probes | `tools/probe2.mjs` and `tools/summarize2.py` | as in the table above |
| Keyboard and withdrawal | `tools/kbd.mjs`, `tools/wd.mjs` | `after/keyboard-consent-checks.json` |

**Servers:** I ran my own on 127.0.0.1:3070 (baseline) and 3071 (after), and stopped both. The dev server on port 3000 was not touched.

## Open items for the next seats

1. **B1 "covers a CTA on 0 pages" is not met** (13 of 57 at 375, 7 of 57 at 1440). The strip is as small as the SPEC allows. The remaining overlaps are hero and band CTAs that sit low in the first viewport. SPEC 5.2 makes those a template rule: the hero CTA block ends at most 560 px from the top at 375x667 and 700 px at 1440. That is the template and band work. Re-run `tools/probe2.mjs` after it.
2. **Consent wording** is the SPEC's placeholder; it needs `mkt-writer` and `sme-compliance` sign-off. The YouTube thumbnails load before consent, as before; this needs an `sme-compliance` ruling.
3. **Header maker:**
   - set `data-nav-drawer-open` on `<html>` while the drawer is open, so the launcher stays out;
   - give the desktop and mobile `<nav>` distinct labels (fixes `landmark-unique`, 20 of 57 at 1440).
4. **Footer maker:** add a "Cookie settings" `<button>` that calls `openConsentSettings()` from `lib/consent.ts`.
5. **Not measured:**
   - screen-reader output;
   - the 768 px width;
   - reduced motion;
   - real-device touch;
   - production compression.
