# Maker notes: phase 2 templates (Field Ledger bands, header, footer, ruled FAQ, offer band)

Task EXEC-TASK-f7d702598c (T2). Maker seat app-frontend, model claude-opus-5-5. Branch `redesign/r2-phase2-templates`
(cut from 886dc72). Spec: `marketing/onam-assets/website-redesign-2026-12/reviews/phase2/SPEC.md`.
Commits on this branch for this job: d591d6a (band components, SEO crawl tools, before-crawl) and the commit that adds
this file (templates, header, footer, FAQ, offer band, type scale). Not pushed. Not deployed.
The a11y job (B1 to B3, C-2, C-3, C-5) is in ad9bfe8, with its notes in `MAKER-NOTES-A11Y.md`.

## 1. What was built

| Spec section | Where |
|---|---|
| 1, seven band types | `src/components/site/ledger/`: Band (rail at 1280 and above, 180 px; 1200 px content), BandHeading, StatementCapture (band 1 and hero), LedgerTable and RuledList, ProductScreen, StepsRule, SourcedNumber, RuledFaq, OfferBand |
| 2, header | `src/data/site-nav.ts` (new, read by header and footer) and `Navbar.tsx`: Products, Solutions, Pricing (plain link), Resources, Company; Log in, Book a demo, Start free; two-column Products panel with the Agentic SOC column tagged Live; disclosure keyboard; mobile drawer |
| 3, footer | `Footer.tsx`: brand name only, offer pair above the legal line, Cookie settings |
| 4, ruled FAQ | `RuledFaq.tsx` replaces `ComicFaq.tsx` (deleted). The FAQPage JSON-LD is built from the same data by `faqJsonLd` |
| 5.2, hero rule | Below 640 px the CTA block moves right after the H1 (CSS `order` only, the DOM order is unchanged): StatementCapture, home Hero and SecuritySpotlight, why-onam, pricing, start-free, whitepapers, docs QuestionHero. The audit-scan hero top padding is tighter |
| 8.3, type sizes | Every arbitrary `text-[Npx]` of 12 px and above in rendered (non-mockup) text is mapped to the 8-step scale (`after2/type-scale-codemod.txt` lists the 48 files). Weights are capped at 600 in the touched files |
| 9, offer band | `OfferBand` on every template. Agentic SOC pages lead with Book a demo (`product=aiops`); Trust keeps Start free as primary. Next-step bands on Trust, Docs layout, Whitepapers, Architecture and the Solutions index |
| Templates | ProductPageTemplate, CloudSolutionTemplate, IndustrySolutionTemplate, docs layout (docs.tsx, docs.$.tsx, docs.index.tsx), blog and learn article layouts, compare template, home |

Band orders: product 1, anchor, 2, 3, 4, 2, 3, 6, 7. Cloud 1, 2, 4, 2, 5, 3, 2, 6, 2 (related reading), 7. Industry 1, 2,
3, 2, 1, 2, 6, 7.

## 2. Visible text that changed (copy was frozen; each change is explained)

The page copy, URLs, titles, meta and schema are unchanged (section 4). These interface strings are new or changed:

- **Header and footer** (`site-nav.ts`):
  - the Products line "Find, rank and fix by prompt" (SPEC 2.1);
  - "All modules";
  - "Book a demo of Onam Agentic SOC";
  - five "By need" labels (SPEC 2.1);
  - the footer offer line;
  - "Docs" moved to Resources and "Why Onam" to Company (SPEC 2.1);
  - the duplicate Resources entries "Plans & pricing" and "Cloud marketplaces" were dropped (Pricing stays a top-level link; the marketplaces section is still on Why Onam);
  - Log in opens in the same tab.
- **Offer bands (SPEC 9):**
  - the labels are exactly "Start free" and "Book a demo". "Book a live demo" became "Book a demo", and compare's "Scan one account free" became "Start free";
  - one-line band leads were added: Docs, "Try this on your own cloud."; Trust, "See Onam on your own cloud"; Architecture, "See {AI_PRODUCT} on your own cloud"; Solutions index, "Start on your own cloud";
  - the audit-scan buttons inside closing bands were replaced by the standard pair (coordinator decision), and the blog closing band's /audit-scan link went with them. /audit-scan is still linked from the home page, Pricing and the security home.
- **Cloud related reading:** the heading is now "{cloud} security: related reading". Only the em-dash was removed, per the spec's no-em-dash rule.
- **FAQ:** the comic FAQ's speaker labels "You" and "Onam" are gone (they were decoration); every question and answer is unchanged.
- **Live tag:** "Live" on the Agentic SOC column (SPEC 2.1); the "early" label was removed from the header.

## 3. SEO no-regression (`seo/DIFF.md`, `seo/TEXT-LOSS.md`)

**Method:** crawl all 224 sitemap URLs before (886dc72) and after, on my own port 3071.

**No change** on any of the 224 URLs in:
- status;
- title;
- description;
- robots;
- canonical;
- og title, description and URL;
- H1;
- JSON-LD.

**Main text** differs on 203 of 224 URLs.
- 10,112 words left the rendered main text (case-insensitive). Of those, 608 are absent from the after server HTML of `<main>`. They break down as:
  - the FAQ speaker labels "you" and "onam" (most pages);
  - "live" (from "Book a live demo");
  - the audit-scan button words;
  - step numbers and "Ask N more questions" counters;
  - animated counter values (for example 867 and 17% on /platform/remediation). These were never in the server HTML before or after; I checked on both builds.
- The other 9,504 words are still in the server HTML. They are mostly text that moved, or closed FAQ answers that the browser does not render (`hidden="until-found"`).

**Links**
- Internal links in main: no page has fewer (11,349 before, 11,613 after).
- No header or footer path was removed. Header 62 → 66 links and footer 47 → 53 links (`header-links-*.txt`, `footer-links-*.txt`).
- Book a demo and Start free now carry `?from=<path>`.

## 4. Probes, 57 pages (`after2/`, baseline re-run with the same final probe in `baseline2/`)

| Check | Baseline 886dc72 | After |
|---|---|---|
| B1: CTA covered by the strip, 375×667 / 375×812 / 1440 | 8 / 17 / 3 of 57 | 0 / 0 / 0 of 57 |
| B1: any main control under the strip, 375×667 / 375×812 / 1440 | 20 / 30 / 24 | 10 / 14 / 23 |
| B2: launcher over a strip button or a control in the sweep | 57 of 57 at 375 | 0 of 57 |
| B3: unreachable scrollers, 375 / 1440 | 13 / 2 | 0 / 0 |
| Skip link | 0 of 57 | 57 of 57 |
| axe WCAG-clean, 375 / 1440 | 30 / 34 | 52 / 49 |
| Pages over 8 type sizes, at 375 / 768 / 1440 | 31 / 38 / 40 of 57 | 0 / 0 / 0 of 57 (maximum 8) |
| Keyboard: header, drawer, footer, FAQ | not measured | 22 of 22 pass |

**What the probe counts as a CTA:**
- a filled or bordered link or button, 2 to 40 characters long and 28 to 60 px tall;
- with its vertical centre inside the viewport.

Form fields, form submits and toggle buttons (`aria-pressed`) are reported separately as controls. Three pages have one under the strip:
- the audit-scan form submit at 1440;
- the contact product toggle at 375×667;
- the blog category filters at 375×667. These became `aria-pressed` toggles in this commit.

All three can be scrolled clear: the page pads its bottom by the strip height.

**Remaining axe findings** (out of scope or pre-existing):
- color-contrast inside console mockups (5 pages at 375, 8 at 1440);
- empty-table-header on /pricing (3 pages);
- heading-order on 2 pages;
- landmark-unique on 8 pages at 1440 (docs asides).

**Builds:**
- tsc: clean.
- `npm test`: 133 of 133 pass.
- Build exit 0. The bundle gate passes: entry 125.3 KB gzipped against the 200 KB budget.
- ESLint on the 92 touched files: 1,443 problems after against 1,525 before on the files that existed at 886dc72. All are prettier formatting or react-refresh.

## 5. Open items

- **Identity rules left on touched files:**
  - `rounded-xl/2xl/full` remain in 37 touched files. Many are dots and avatars; cards were not mass-changed.
  - `ShieldCheck` remains in 7 touched files.
  - These are not in SPEC 8.3 and are left for the visual review.
- **Not rebuilt to band components:**
  - the services and framework sections keep their old styling;
  - the frameworks band is a type-5 layout but not a true SourcedNumber.
- **Consent:**
  - the consent wording and YouTube loading were left as briefed (SME review);
  - the follow-up commit applies the SME verdict;
  - the consent strip grows with the new wording, which is measured in that commit's notes.
- **Not done here:**
  - the Logo was not changed (out of scope);
  - existing em-dashes in page copy were not touched (copy freeze).
- **Visual review:** not done here; it needs the click-through reviewer seat.
