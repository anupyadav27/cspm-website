/**
 * Competitor pages (/compare/onam-vs-*) that show our published ratings and vendor quotes.
 * Run: npx tsx scripts/test-compare-pages.ts
 *
 * Proves: the score block equals a recount of the published rows, "where they lead" lists every
 * row the vendor is rated higher on and each has a public source and a read date; every vendor
 * quote is verbatim in vendor-quotes.json; no score is typed in the page data or components; the
 * page copy keeps "Prisma Cloud" and the title and description limits; retired addresses point at
 * the new page and stay out of the sitemap.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COMPETITORS, QUESTIONS, getCompetitor } from "../src/data/compare";
import { areasInWords, headToHead, threatDetectionFaq } from "../src/lib/compare-score";
import type { MatrixData } from "../src/lib/capability-ratings";

const root = join(import.meta.dirname, "..");
const read = (p: string) => readFileSync(join(root, p), "utf8");
let failed = 0;
let passed = 0;
function check(name: string, ok: boolean, detail = "") {
  if (ok) passed++;
  else {
    failed++;
    console.error(`FAIL ${name} ${detail}`);
  }
}

const matrix = JSON.parse(read("src/data/capability-ratings/threat-detection.json")) as MatrixData;
const quotesFile = read("src/data/vendor-quotes.json");
const knownTexts = new Set<string>();
JSON.parse(quotesFile, (k, v) => {
  if (k === "text") knownTexts.add(v);
  return v;
});

const SLUG = "onam-vs-cortex-cloud";
const c = getCompetitor(SLUG)!;
check("page exists", !!c);
check("old slug is gone from the data", !getCompetitor("onam-vs-prisma-cloud"));
check("seven shared questions", QUESTIONS.length === 7 && !c.questions);
check("title mentions Prisma Cloud", /Prisma Cloud/.test(c.metaTitle ?? ""));
check("title fits", (c.metaTitle ?? "").length <= 60, String(c.metaTitle?.length));
check(
  "description fits",
  (c.metaDescription ?? "").length <= 155,
  String(c.metaDescription?.length),
);
check("FAQ mentions Prisma Cloud", !!c.faqs?.some((f) => /Prisma Cloud/.test(f.q)));

// Quotes: verbatim from the file, each with a URL and a date.
check("has quotes", (c.inTheirWords ?? []).length > 0);
for (const v of c.inTheirWords ?? []) {
  check(
    `quote source ${v.url}`,
    v.url.startsWith("https://www.paloaltonetworks.com/") && !!v.accessed,
  );
  for (const q of v.quotes) check("quote is verbatim", knownTexts.has(q), q);
}
for (const f of c.faqs ?? []) {
  for (const m of f.a.matchAll(/\u201c([^\u201d]+)\u201d/g))
    check("FAQ quote is verbatim", knownTexts.has(m[1]), m[1]);
  check(`FAQ sources: ${f.q}`, !!f.sources?.every((s) => s.url.startsWith("https://") && s.readOn));
}

// Scores: recounted from the raw rows, not from the stored totals.
const POINT = { full: 1, partial: 0.5, none: 0, unknown: 0 } as const;
for (const comp of COMPETITORS.filter((x) => x.ratedAs)) {
  const key = comp.ratedAs!;
  const h = headToHead(matrix, key);
  const rows = matrix.rows.filter((r) => r.scored);
  const onam = rows.reduce((n, r) => n + POINT[r.onam.rating], 0);
  const cellPoints = (r: (typeof rows)[number]) =>
    r.vendors[key].status === "rated" ? POINT[r.vendors[key].rating!] : 0;
  const other = rows.reduce((n, r) => n + cellPoints(r), 0);
  check(
    `${key}: points`,
    h.onam.points === onam && h.other.points === other,
    `${h.onam.points}/${onam} ${h.other.points}/${other}`,
  );
  check(`${key}: total`, h.total === rows.length);
  check(
    `${key}: percents`,
    h.onam.percent === Math.round((100 * onam) / rows.length) &&
      h.other.percent === Math.round((100 * other) / rows.length),
  );
  const ahead = rows.filter((r) => cellPoints(r) > POINT[r.onam.rating]).map((r) => r.id);
  check(
    `${key}: every row they lead is listed`,
    ahead.length > 0 && ahead.join() === h.rowsOtherAhead.map((r) => r.id).join(),
  );
  for (const r of h.rowsOtherAhead)
    check(`${key} ${r.id}: source and date`, r.sources.length > 0 && !!r.readOn && !!r.onamNote);
  check(
    `${key}: areas split`,
    h.otherLeads.length + h.level.length + h.onamLeads.length === h.areas.length,
  );
  check(
    `${key}: names every area they lead`,
    h.otherLeads.every((a) => areasInWords(h).toLowerCase().includes(a.toLowerCase())),
  );
  check(
    `${key}: FAQ states both scores`,
    [h.onam.percent, h.other.percent].every((n) => threatDetectionFaq(h).a.includes(`${n}%`)),
  );
}

// Nothing typed by hand, and no adjective or retired wording on the page.
const own = [
  c.intro,
  c.honestLimit,
  c.metaTitle,
  c.metaDescription,
  ...(c.faqs ?? []).flatMap((f) => [f.q, f.a]),
].join(" ");
check("no typed score in the page data", !/\d+(\.\d+)?\s*(%|points|of \d)/.test(own));
// The one allowed "0-100%" is the framework score scale in the compliance answer.
const answers = QUESTIONS.map((q) => q.onam)
  .join(" ")
  .replace("0-100% score", "score");
check("no typed score in the answers", !/\d+\s*%/.test(answers));
for (const f of ["src/components/site/compare/HeadToHead.tsx", "src/routes/compare/$slug.tsx"])
  check(`no typed score in ${f}`, !/\d+(\.\d+)?% *[,.<]/.test(read(f)));
check(
  "no adjective or retired wording",
  !/\b(legacy|closed|outdated|expensive|complex|bloated|clunky|slow|limited|young company|no public reference|estate|Onam AI)\b/i.test(
    own,
  ),
);

// Retired addresses: one hop to the new page, never in the sitemap.
for (const f of ["onam-vs-prisma-cloud.tsx", "onam-vs-cortex-cloud[.]html.tsx"])
  check(
    `${f} redirects to the new page`,
    read(`src/routes/compare/${f}`).includes(`legacyCompareRedirect("${SLUG}")`),
  );
check("redirect helper is a 301", read("src/lib/legacy-compare.ts").includes("statusCode: 301"));
const sitemap = read("public/sitemap.xml");
check("new page in sitemap", sitemap.includes(`/compare/${SLUG}</loc>`));
check(
  "redirects not in sitemap",
  !/onam-vs-prisma-cloud<|onam-vs-cortex-cloud\.html/.test(sitemap),
);

if (failed) {
  console.error(`test-compare-pages: ${failed} failed, ${passed} passed`);
  process.exit(1);
}
console.log(`test-compare-pages: ${passed} checks passed`);
