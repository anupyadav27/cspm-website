/**
 * Tests for the copy rule build check (scripts/copy-rule-patterns.mjs, copy-rule-check.mjs).
 * Owner decision 7, 14 Dec 2026: the build fails when rendered copy states a product count.
 * Run: npx tsx scripts/test-copy-rule.ts
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
// @ts-expect-error plain .mjs module without types
import { findCounts, factNumbers } from "./copy-rule-patterns.mjs";
// @ts-expect-error plain .mjs module without types
import { fieldsOf, checkFields, stripSamples } from "./copy-rule-check.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const facts: number[] = factNumbers(readFileSync(join(here, "../src/lib/product-facts.ts"), "utf8"));

let failed = 0;
const hits = (t: string) => findCounts(t, { facts }) as { match: string }[];
function mustFlag(t: string) {
  if (hits(t).length === 0) { failed++; console.error(`FAIL should flag: ${t}`); }
}
function mustPass(t: string) {
  const h = hits(t);
  if (h.length) { failed++; console.error(`FAIL should pass: ${t}  (flagged "${h[0].match}")`); }
}

// Counts the owner rule forbids.
[
  "Onam checks 13,023 rule definitions on every scan.",
  "Posture checks across seven clouds.",
  "144 compliance frameworks with evidence per control",
  "SaaS security for 94 SaaS platforms",
  "30 engines on one graph",
  "SAST in 17 languages",
  "10,000+ security rules",
  "Four agents work today",
  "Seven pillars, one posture score",
  "7-layer topology analysis",
  "34 CIS technology benchmarks",
  "dozens of cloud services",
  "thousands of rules without agents",
  "Covers 679 cloud services",
  "All 7 Clouds supported",
  "6 Frameworks",
  "the 144 Onam maps to", // a cleared fact on its own, no noun beside it
  "11,968",
  // An allowlisted phrase nearby must not clear a real count (QA round 2).
  "More than 10,000 rules",
  "SOC 2 reports plus 144 frameworks",
  "Phase 2 adds 30 engines",
  "Version 3 covers 17 languages",
  "25 units cover seven clouds",
  "ISO 27001 and twelve frameworks",
  // Spelled-out numbers before counted nouns (coordinator, round 2).
  "Posture checks across seven clouds",
  "four agents work today",
  "nine SaaS platforms",
  "ten languages",
  "thirty engines on one graph",
  "two rule engines and five services",
  "six layers of network analysis",
  "eleven pillars",
  "Supports five cloud platforms",
  "a score from three checks of equal weight",
].forEach(mustFlag);

// Allowed: prices, plan units, dates, durations, versions, standard names, steps, legal.
[
  "$20 per unit a month, minimum 25 units",
  "The free plan covers up to 25 units of cloud security",
  "Published 2026-11-27 · 9 min read",
  "Data is kept for 30 days after deactivation",
  "ISO 27001 controls and NIST 800-53 Rev 5 controls",
  "SOC 2 controls, OWASP Top 10 risks, CIS Controls v8",
  "Microsoft 365 policies and Dynamics 365 integrations",
  "One cloud account, one platform",
  "1 Discover resources 2 Run posture rules 3 Raise severity",
  "01 Which clouds get first-class treatment?",
  "2 Check every resource",
  "[ ] 11 Custom password policy set on the account",
  "a 0 to 100 score from findings",
  "Seldon Core 2 service",
  "HTTP 403 on a specific service",
  "Version 3 of the console",
  "Everything in one place, on one graph",
  "One finding maps to every framework it affects",
  "$14 per unit, 25 units minimum, billed monthly",
  "Published 1 December 2026, updated 2026-12-14",
  "Every major cloud: AWS, Azure, Google Cloud, Oracle Cloud, Alibaba Cloud, IBM Cloud and Kubernetes",
].forEach(mustPass);

// Element-level allowlist: sample data inside a recreation is skipped, the caption is not.
const html = `<html><head><title>CSPM | Onam</title><meta name="description" content="Posture checks for every cloud"></head>
<body><h1>CSPM</h1><div data-copy-rule="sample"><div><span>565 Failing Controls</span></div><div>6 Frameworks</div></div>
<p>Recreation with sample data.</p><img alt="Illustration, sample data"></body></html>`;
const sampleHits = checkFields("/platform/cspm", fieldsOf(html), facts);
if (sampleHits.length) { failed++; console.error("FAIL sample block not stripped", sampleHits); }
if (/565/.test(stripSamples(html))) { failed++; console.error("FAIL stripSamples left the sample text"); }

// Every field a crawler reads is checked: title, meta, H1, JSON-LD, alt.
const leaky = `<html><head><title>CSPM across 7 clouds | Onam</title>
<meta name="description" content="144 frameworks mapped"><meta property="og:title" content="30 engines">
<script type="application/ld+json">{"@type":"FAQPage","mainEntity":[{"name":"Which clouds?","acceptedAnswer":{"text":"Onam covers seven clouds."}}]}</script>
</head><body><h1>Onam scans 13,023 rules</h1><img alt="94 SaaS platforms on one graph"></body></html>`;
const fields = new Set((checkFields("/x", fieldsOf(leaky), facts) as { field: string }[]).map((h) => h.field.split(" ")[0]));
for (const f of ["title", "meta", "json-ld", "h1", "img"]) {
  if (!fields.has(f)) { failed++; console.error(`FAIL field not checked: ${f}`); }
}

// Form option lists are not claims: "More than 200" in a <select> is a visitor's answer.
const form = `<html><head><title>Partners</title></head><body><select><option>51-200</option><option>More than 200</option></select><label>Which clouds do your clients use?</label></body></html>`;
if (checkFields("/partners", fieldsOf(form), facts).length) { failed++; console.error("FAIL select options flagged"); }

// The /trust sub-processor table passes (legal disclosure, owner decision 4).
const trust = `<html><head><title>Trust</title></head><body><h2>Sub-processors</h2><table><tr><td>Amazon Web Services</td><td>The region agreed with each customer</td></tr></table></body></html>`;
if (checkFields("/trust", fieldsOf(trust), facts).length) { failed++; console.error("FAIL trust sub-processor table flagged"); }

// Legal text on /company/privacy is allowlisted at route level; the same text elsewhere is not.
const legal = `<html><head><title>Privacy</title></head><body><p>We collect three categories of data.</p></body></html>`;
if (checkFields("/company/privacy", fieldsOf(legal), facts).length) { failed++; console.error("FAIL privacy legal text flagged"); }

if (failed) { console.error(`copy rule tests: ${failed} failure(s)`); process.exit(1); }
console.log("copy rule tests: OK");
