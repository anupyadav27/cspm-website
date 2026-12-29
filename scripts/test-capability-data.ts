/**
 * Tests for the capability ratings generator and the copy built from it
 * (scripts/build-capability-data.ts, src/lib/capability-ratings.ts, src/lib/capability-copy.ts).
 * Run: npx tsx scripts/test-capability-data.ts
 *
 * Covers: scoring (full 1, partial 0.5, every scored row counted), unverified competitor rows
 * (0 points, "Not found in public sources", no link), rows no competitor was researched on
 * (shown, not scored, scored again once a re-read verifies a source), the public-text rule
 * (internal detail refused), matrix configs (named hosts only, a second vendor set builds), and,
 * for EVERY committed matrix (each src/data/capability-ratings/<slug>.config.json): the data file
 * (summary equals a recomputation, nothing internal published, sources on allowed hosts, every
 * Onam full row has a Product Truth key), then the threat-detection copy and llms lines.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildMatrix,
  configProblems,
  hostEntryProblems,
  loadConfig,
  parseFeatures,
  sourceAllowed,
  toCsv,
  type Area,
} from "./build-capability-data";
import {
  METHOD_CORE,
  NOT_FOUND,
  publicTextProblems,
  scoreRows,
  vendorCell,
  type MatrixConfig,
  type MatrixData,
  type VendorKey,
} from "../src/lib/capability-ratings";
import {
  behindSentence,
  faqs,
  leaderSummary,
  llmsBlock,
  llmsFullSection,
} from "../src/lib/capability-copy";
// @ts-expect-error plain .mjs module without types
import { findCounts, factNumbers } from "./copy-rule-patterns.mjs";

const here = dirname(fileURLToPath(import.meta.url));
let failed = 0;
let passed = 0;
function ok(cond: unknown, msg: string) {
  if (cond) passed++;
  else {
    failed++;
    console.error(`FAIL ${msg}`);
  }
}
const eq = (a: unknown, b: unknown, msg: string) =>
  ok(
    JSON.stringify(a) === JSON.stringify(b),
    `${msg}: got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`,
  );

/* --------------------------------- features parser --------------------------------- */
const yaml = `areas:
  - id: A
    name: AWS log and event sources
    features:
      - {id: A1, name: "CloudTrail management events"}
      - {id: A2, name: "Data events (S3 \\"object\\")"}
  - id: B
    name: Other sources   # comment
    features:
      - {id: B1, name: "Azure activity log"}
`;
const parsed = parseFeatures(yaml);
eq(
  parsed.map((a) => [a.id, a.name, a.features.length]),
  [
    ["A", "AWS log and event sources", 2],
    ["B", "Other sources", 1],
  ],
  "parseFeatures areas",
);
eq(parsed[0].features[1].name, 'Data events (S3 "object")', "parseFeatures escaped quotes");

/* ------------------------------------ fixtures ------------------------------------ */
/** A fixture config: the v118 vendor set, test hosts only. */
const fx: MatrixConfig = {
  slug: "test-matrix",
  title: "Test capability ratings",
  vendors: [
    { key: "onam", name: "Onam", product: "Onam" },
    { key: "wiz", name: "Wiz", product: "Wiz" },
    { key: "cortex", name: "Cortex Cloud", product: "Cortex Cloud" },
    { key: "orca", name: "Orca Security", product: "Orca" },
    { key: "crowdstrike", name: "CrowdStrike", product: "CrowdStrike" },
    { key: "defender", name: "Microsoft Defender for Cloud", product: "Defender" },
  ],
  source_hosts: {
    wiz: ["wiz.io"],
    cortex: ["paloaltonetworks.com", "cortex.marketplace.pan.dev"],
    orca: ["orca.security", "github.com/orcasecurity/orca-skills"],
    crowdstrike: ["crowdstrike.com", "library.humio.com"],
    defender: ["learn.microsoft.com"],
  },
  cloud_provider_hosts: ["cloud.google.com", "learn.microsoft.com"],
  label_overrides: { A2: "Two, relabelled" },
  onam_defined_rows: ["B2"],
  method: [...METHOD_CORE],
};
eq(configProblems(fx), [], "fixture config is valid");
const areas: Area[] = [
  {
    id: "A",
    name: "Area A",
    features: [
      { id: "A1", name: "one" },
      { id: "A2", name: "two" },
    ],
  },
  {
    id: "B",
    name: "Area B",
    features: [
      { id: "B1", name: "three" },
      { id: "B2", name: "four (new)" },
    ],
  },
];
type R = { rating: string; verified?: boolean; source?: string; evidence?: string };
const vendor = (rows: Record<string, R>, extra: Record<string, unknown> = {}) => ({
  vendor: "x",
  rated_on: "2026-12-06",
  ratings: rows,
  ...extra,
});
const src = "https://cloud.google.com/doc";
function fixture() {
  return {
    onam: {
      vendor: "Onam",
      rated_on: "2026-12-25",
      ratings: {
        A1: { rating: "full", evidence: "internal #123 CDR_X_ENABLED" },
        A2: { rating: "partial" },
        B1: { rating: "none" },
        B2: { rating: "full" },
      },
    },
    wiz: vendor(
      {
        A1: { rating: "full", verified: true, source: src, evidence: "secret wording" },
        A2: { rating: "full", verified: false, source: src },
        B1: { rating: "full", verified: true, source: src },
        B2: { rating: "unknown", verified: false },
      },
      { strengths: ["s"], complaints: ["c"], pricing: "p" },
    ),
    cortex: vendor({
      A1: { rating: "partial", verified: true, source: src },
      A2: { rating: "partial", verified: true, source: src },
      B1: { rating: "none", verified: true, source: src },
      B2: { rating: "unknown", verified: false },
    }),
    orca: vendor({
      A1: { rating: "unknown", verified: false },
      B2: { rating: "unknown", verified: false },
    }),
    crowdstrike: vendor({
      A1: { rating: "partial", verified: false, source: src },
      B2: { rating: "full", verified: false },
    }),
    defender: vendor({
      A1: { rating: "full", verified: true, source: src },
      B2: { rating: "unknown", verified: false },
    }),
  } as Record<VendorKey, ReturnType<typeof vendor>>;
}
const notes = Object.fromEntries(
  ["A1", "A2", "B1", "B2"].map((id) => [
    id,
    {
      public_note: `Plain public note for ${id}. Live.`,
      public_link: "/platform/cdr",
      pt_key: null,
    },
  ]),
);

/* ------------------------------------- scoring ------------------------------------- */
{
  const { data } = buildMatrix({
    config: fx,
    areas,
    raw: fixture() as never,
    notes,
    scoredOn: "2026-12-29",
  });
  const row = (id: string) => data.rows.find((r) => r.id === id)!;
  // B2: every competitor unverified -> Onam-defined, shown but not scored.
  ok(row("B2").scored === false, "row with no researched competitor is not scored");
  ok(row("A1").scored && row("A2").scored && row("B1").scored, "researched rows are scored");
  eq(data.summary.rows, 3, "scored row count excludes unresearched rows");
  eq(data.summary.rows_shown, 4, "all rows shown");
  eq(data.summary.unscored_rows, ["B2"], "unscored rows listed");
  const v = (k: VendorKey) => data.vendors.find((x) => x.key === k)!;
  eq(v("onam").points, 1.5, "Onam points: full 1 + partial 0.5 + none 0 (B2 excluded)");
  eq(v("wiz").points, 2, "Wiz: verified full A1 + B1; unverified A2 scores 0");
  eq(v("cortex").points, 1, "Cortex: verified partial A1 + A2; verified none scores 0");
  eq(v("crowdstrike").points, 0, "CrowdStrike: unverified partial scores 0");
  eq(v("onam").percent, 50, "Onam percent 1.5 of 3");
  eq(v("wiz").percent, 67, "Wiz percent 2 of 3, same rounding");
  eq(v("wiz").rows_with_public_source, 2, "Wiz rows with a public source (scored rows only)");
  const a = data.areas.find((x) => x.id === "A")!;
  eq(a.points.onam, 1.5, "area A Onam points");
  eq(a.points.defender, 1, "area A Defender points");
  eq(
    a.best_other,
    { points: 1, vendors: ["wiz", "cortex", "defender"] },
    "area A best other lists every vendor at the max",
  );
  eq(a.result, "lead", "area A: Onam 1.5 > 1 leads");
  const b = data.areas.find((x) => x.id === "B")!;
  eq(
    [b.rows, b.unscored_rows, b.result],
    [1, 1, "behind"],
    "area B: B2 unscored, Wiz full beats Onam none",
  );
  eq(
    [data.summary.top_or_tied, data.summary.leads, data.summary.behind_areas],
    [1, 1, ["B"]],
    "summary counts",
  );
  // Recompute equals the published summary.
  const re = scoreRows(data.rows, areas, fx.vendors);
  eq(re.summary, data.summary, "scoreRows recomputation equals summary");

  /* -------------------------------- unverified rendering -------------------------------- */
  const a2wiz = row("A2").vendors.wiz;
  eq(
    [a2wiz.status, a2wiz.shown, a2wiz.points, a2wiz.source_url, a2wiz.rating],
    ["not_found", NOT_FOUND, 0, null, null],
    "unverified full renders as not found, no link, no rating",
  );
  const b1cortex = row("B1").vendors.cortex;
  eq(
    [b1cortex.shown, b1cortex.points, b1cortex.source_url],
    [NOT_FOUND, 0, null],
    "verified none still shows not found, never 'No'",
  );
  eq(row("A2").vendors.orca.shown, NOT_FOUND, "missing vendor row renders as not found");
  const json = JSON.stringify(data);
  for (const bad of [
    "secret wording",
    "strengths",
    "complaints",
    "pricing",
    '"verified"',
    '"evidence"',
    "#123",
    "CDR_X",
  ])
    ok(!json.includes(bad), `published data does not contain ${bad}`);
  ok(
    !/"shown":"(No|Not supported|Missing)"/.test(json),
    "no vendor cell shown as No / Not supported / Missing",
  );
  const csv = toCsv(data).trim().split("\n");
  eq(csv.length, 1 + 4 * fx.vendors.length, "CSV: header + one line per row per vendor");
  eq(
    [row("A2").capability, row("A1").capability],
    ["Two, relabelled", "one"],
    "label override from the config",
  );
  eq(
    data.rows.filter((r) => r.onam_defined).map((r) => r.id),
    ["B2"],
    "Onam-defined rows from the config",
  );
  eq(
    [data.matrix, data.title, data.method],
    [fx.slug, fx.title, fx.method],
    "slug, title and method from the config",
  );
  eq(
    data.vendors.map((v) => v.key),
    fx.vendors.map((v) => v.key),
    "vendor columns in config order",
  );

  /* ---------------------------------- overrides ---------------------------------- */
  const { data: d2 } = buildMatrix({
    config: fx,
    areas,
    raw: fixture() as never,
    notes,
    scoredOn: "2026-12-29",
    sme: { A1: { rating: "partial", public_note: "Expert note, plain. Live." } },
    rereads: {
      orca: { B2: { rating: "full", verified: true, source: src, read_on: "2026-12-29" } },
    },
  });
  const r2 = (id: string) => d2.rows.find((r) => r.id === id)!;
  eq(
    [r2("A1").onam.rating, r2("A1").onam.public_note],
    ["partial", "Expert note, plain. Live."],
    "expert verdict replaces rating and note",
  );
  ok(r2("B2").scored, "a re-read that verifies a source brings the row back into the score");
  eq(
    [r2("B2").vendors.orca.shown, r2("B2").vendors.orca.read_on],
    ["Full", "2026-12-29"],
    "re-read cell shows rating and its own read date",
  );
  eq(
    d2.vendors.find((x) => x.key === "orca")!.read_on_last,
    "2026-12-29",
    "vendor read range picks up the re-read date",
  );
  eq(d2.summary.rows, 4, "scored rows after re-read");

  /* ------------------------------------ refusals ------------------------------------ */
  let threw = "";
  try {
    buildMatrix({
      config: fx,
      areas,
      raw: fixture() as never,
      notes,
      scoredOn: "2026-12-29",
      sme: {
        A1: { rating: "full", public_note: "Proven in PR #2180 behind CDR_DNS_RESOLVER_LOGS." },
      },
    });
  } catch (e) {
    threw = (e as Error).message;
  }
  ok(
    /A1 Onam public note: PR or issue number/.test(threw) && /switch or flag name/.test(threw),
    "generator refuses an expert note with internal detail",
  );
  threw = "";
  try {
    buildMatrix({
      config: fx,
      areas,
      raw: fixture() as never,
      notes,
      scoredOn: "2026-12-29",
      rereads: { wiz: { A1: { rating: "full", verified: true, source: "not a url" } } },
    });
  } catch (e) {
    threw = (e as Error).message;
  }
  ok(
    /verified without an http\(s\) source/.test(threw),
    "generator refuses a verified re-read without a source URL",
  );
  ok(
    vendorCell({ rating: "unknown", verified: true, read_on: "2026-12-06" }).status === "not_found",
    "verified unknown is not found",
  );
}

/* ------------------------------------ source allow-list ------------------------------------ */
// The committed threat-detection config: named hosts only (v118 backlog: no google.com or
// microsoft.com subdomain wildcard, no bare github.com/orcasecurity prefix).
const td = loadConfig("threat-detection");
for (const [v, u, want] of [
  ["wiz", "https://www.wiz.io/academy/x", true],
  ["wiz", "https://cloud.google.com/products/security-operations/wiz-supported-logs/pricing", true],
  ["wiz", "https://docs.cloud.google.com/chronicle/docs/ingestion/default-parsers/wiz-io", true],
  ["wiz", "https://services.google.com/fh/files/misc/x.pdf", true],
  ["wiz", "https://docs.cribl.io/stream/destinations-wiz-defend/", false],
  ["wiz", "https://www.elastic.co/docs/reference/integrations/wiz", false],
  ["wiz", "https://pulse.latio.tech/p/x", false],
  ["wiz", "https://evilwiz.io/x", false],
  ["wiz", "https://blog.wiz.io.evil.com/x", false],
  ["wiz", "https://sites.google.com/view/anyone", false],
  ["wiz", "https://storage.googleapis.com/x", false],
  ["wiz", "https://google.com/x", false],
  ["defender", "https://learn.microsoft.com/x", true],
  ["defender", "https://techcommunity.microsoft.com/x", false],
  ["defender", "https://answers.microsoft.com/x", false],
  ["defender", "https://microsoft.com/x", false],
  ["orca", "https://github.com/orcasecurity/orca-skills/blob/main/x.md", true],
  ["orca", "https://github.com/orcasecurity/orca-skills", true],
  ["orca", "https://github.com/orcasecurity/other-repo/x", false],
  ["orca", "https://github.com/orcasecurity", false],
  ["orca", "https://github.com/orcasecurity/orca-skills-fork/x", false],
  ["orca", "https://github.com/someone/x", false],
  ["orca", "https://orca.security/x", true],
  ["crowdstrike", "https://library.humio.com/x", true],
  ["crowdstrike", "https://crowdstrike.gcs-web.com/x", false],
  ["cortex", "https://cortex.marketplace.pan.dev/x", true],
  ["cortex", "https://pan.dev/x", false],
  ["cortex", "https://cortex-docs.paloaltonetworks.com/x", true],
  ["cortex", "https://wiz.io/x", false],
  ["cortex", "ftp://paloaltonetworks.com/x", false],
] as const)
  eq(sourceAllowed(td, v, u), want, `sourceAllowed ${v} ${u}`);
for (const entry of [
  "google.com/",
  "*.google.com",
  ".microsoft.com",
  "https://wiz.io",
  "github.com/orcasecurity",
  "github.com",
  "www.wiz.io",
  "wiz",
])
  ok(hostEntryProblems(entry).length > 0, `allow-list entry refused: ${entry}`);
for (const entry of [
  "learn.microsoft.com",
  "github.com/orcasecurity/orca-skills",
  "services.google.com/fh/files",
])
  eq(hostEntryProblems(entry), [], `allow-list entry accepted: ${entry}`);
ok(
  configProblems({ ...fx, source_hosts: { ...fx.source_hosts, orca: ["github.com/orcasecurity"] } })
    .length > 0,
  "config refused: bare github.com/orcasecurity",
);
ok(
  configProblems({ ...fx, cloud_provider_hosts: ["*.google.com"] }).length > 0,
  "config refused: wildcard cloud host",
);
ok(
  configProblems({ ...fx, vendors: fx.vendors.slice(1) }).length > 0,
  "config refused: Onam not first",
);
ok(
  configProblems({ ...fx, source_hosts: { ...fx.source_hosts, wiz: [] } }).length > 0,
  "config refused: competitor without hosts",
);
ok(
  configProblems({ ...fx, method: fx.method.slice(1) }).length > 0,
  "config refused: method without a shared line",
);
ok(configProblems(fx, "other-slug").length > 0, "config refused: slug differs from file name");
{
  let threw = "";
  try {
    buildMatrix({
      config: { ...fx, vendors: fx.vendors.slice(1) },
      areas,
      raw: fixture() as never,
      notes,
      scoredOn: "2026-12-29",
    });
  } catch (e) {
    threw = (e as Error).message;
  }
  ok(/config: the first vendor must be "onam"/.test(threw), "generator refuses a bad config");
}

/* --------------------------- a second matrix with another vendor set --------------------------- */
{
  const k8s: MatrixConfig = {
    ...fx,
    slug: "test-other-vendors",
    vendors: [
      fx.vendors[0],
      { key: "sysdig", name: "Sysdig", product: "Sysdig Secure" },
      { key: "aqua", name: "Aqua", product: "Aqua Platform" },
    ],
    source_hosts: {
      sysdig: ["docs.sysdig.com"],
      aqua: ["aquasec.com", "github.com/aquasecurity/trivy"],
    },
    cloud_provider_hosts: [],
    label_overrides: {},
    onam_defined_rows: [],
  };
  eq(configProblems(k8s), [], "second vendor set config is valid");
  const f = fixture();
  const raw = {
    onam: f.onam,
    sysdig: vendor({
      A1: { rating: "full", verified: true, source: "https://docs.sysdig.com/a" },
      B1: { rating: "partial", verified: true, source: "https://github.com/aquasecurity/trivy/x" },
    }),
    aqua: vendor({
      A1: { rating: "partial", verified: true, source: "https://www.aquasec.com/a" },
      A2: {
        rating: "full",
        verified: true,
        source: "https://github.com/aquasecurity/trivy/blob/main/x.md",
      },
    }),
  };
  let threw = "";
  try {
    buildMatrix({ config: k8s, areas, raw: raw as never, notes, scoredOn: "2026-12-29" });
  } catch (e) {
    threw = (e as Error).message;
  }
  ok(
    /sysdig B1: source host is not the vendor's own/.test(threw),
    "allow-list is per vendor: Aqua's repository does not back a Sysdig cell",
  );
  raw.sysdig.ratings.B1.source = "https://docs.sysdig.com/b";
  const { data: dk } = buildMatrix({
    config: k8s,
    areas,
    raw: raw as never,
    notes,
    scoredOn: "2026-12-29",
  });
  eq(
    dk.vendors.map((v) => [v.key, v.points]),
    [
      ["onam", 1.5],
      ["sysdig", 1.5],
      ["aqua", 1.5],
    ],
    "second vendor set scores",
  );
  eq(
    Object.keys(dk.rows[0].vendors),
    ["sysdig", "aqua"],
    "row cells carry only that matrix's competitors",
  );
  eq(
    dk.areas[0].best_other,
    { points: 1.5, vendors: ["aqua"] },
    "area best other within the matrix's vendors",
  );
  eq(dk.summary.unscored_rows, ["B2"], "unscored row with the second vendor set");
  eq(toCsv(dk).trim().split("\n").length, 1 + 4 * 3, "CSV lines follow the matrix's vendor count");
  eq(
    scoreRows(dk.rows, areas, k8s.vendors).summary,
    dk.summary,
    "recompute equals summary for the second vendor set",
  );
}
{
  let threw = "";
  try {
    buildMatrix({
      config: fx,
      areas,
      raw: fixture() as never,
      notes,
      scoredOn: "2026-12-29",
      rereads: {
        wiz: {
          A1: {
            rating: "full",
            verified: true,
            source: "https://docs.cribl.io/x",
            read_on: "2026-12-29",
          },
        },
      },
    });
  } catch (e) {
    threw = (e as Error).message;
  }
  ok(
    /source host is not the vendor's own/.test(threw),
    "generator refuses a verified third-party source",
  );
  const { data: dm } = buildMatrix({
    config: fx,
    areas,
    raw: fixture() as never,
    notes,
    scoredOn: "2026-12-29",
    rereads: {
      orca: {
        A1: {
          rating: "partial",
          verified: true,
          source: "https://orca.security/a ; https://orca.security/b",
          read_on: "2026-12-29",
        },
      },
    },
  });
  eq(
    dm.rows[0].vendors.orca.source_urls,
    ["https://orca.security/a", "https://orca.security/b"],
    "joined URLs become one link each",
  );
}

/* ------------------------------------ public-text rule ------------------------------------ */
const internal = [
  "17 Dec: proven on Onam's account (#2180)",
  "Route 53 Resolver DNS logs live (CDR_DNS_RESOLVER_LOGS=1)",
  "fixed (rules_db_1083 applied 13 Dec)",
  "live query threat_engine_common.cdr_table_events",
  "engines/cdr/cdr_engine/parser/cloudtrail_parser.py",
  "in-app notifications live from the triage for LGTech",
  "Rated full by owner decision (Anup, 23 Dec)",
  "no Navdrik runtime is live",
  "1.37M events in 7 days",
  "190+ active CloudTrail rules",
  "Turning logging on (~$20-60/month)",
  "open decision TC-056",
  "release 986197f",
  "project cloudsecurityapp-437319",
  "onam-eks-cluster has logging off",
  "covered 22 of 53 techniques",
  "Pushes to Splunk and QRadar",
  "Nova Pro eval",
  "Estate and FinOps",
  "No automated containment, by design: Onam Security is read-only in your cloud.",
  "Ask Onam AI about an alert",
  "older events stay searchable for up to a year",
];
for (const t of internal) ok(publicTextProblems(t).length > 0, `public-text rule catches: ${t}`);
for (const t of [
  "Live: detections are pushed to Microsoft Sentinel; other SIEMs can pull them through the read API.",
  "Proven on AWS, Azure and Google Cloud.",
  "Route 53 Resolver query logs are read and checked against Tor and known-bad domains. Live.",
])
  ok(
    publicTextProblems(t).length === 0,
    `public-text rule passes: ${t} (${publicTextProblems(t).join("; ")})`,
  );

/* ------------------------------- every committed matrix ------------------------------- */
const DATA_DIR = join(here, "../src/data/capability-ratings");
const slugs = readdirSync(DATA_DIR)
  .filter((f) => f.endsWith(".config.json"))
  .map((f) => f.replace(/\.config\.json$/, ""))
  .sort();
ok(slugs.length > 0, "at least one matrix config is committed");
console.log(`matrices: ${slugs.join(", ")}`);

/** Cleared Product Truth keys (marketing/facts/product.yaml beside this repo, as the facts gate reads it). */
const productYaml = join(here, "../../marketing/facts/product.yaml");
const clearedKeys: Set<string> | null = existsSync(productYaml)
  ? new Set(
      [
        ...readFileSync(productYaml, "utf8").matchAll(
          /^ {2}([a-z0-9_]+):\n((?: {4}.*\n|[ \t]*\n)*)/gm,
        ),
      ]
        .filter((m) => /^ {4}status:\s*cleared\b/m.test(m[2]))
        .map((m) => m[1]),
    )
  : null;
if (!clearedKeys)
  console.log(
    "report: Product Truth file not found beside the repo; pt_key presence checked, cleared status not measured",
  );

function checkMatrix(slug: string): MatrixData {
  const cfg = loadConfig(slug);
  const t = (m: string) => `[${slug}] ${m}`;
  const srcPath = join(DATA_DIR, `${slug}.json`);
  ok(existsSync(srcPath), t("data file committed"));
  const raw = readFileSync(srcPath, "utf8");
  const data = JSON.parse(raw) as MatrixData;
  const pub = readFileSync(join(here, `../public/data/capability-ratings/${slug}.json`), "utf8");
  ok(pub === raw, t("public JSON equals the module the pages import"));
  const pubCsv = readFileSync(join(here, `../public/data/capability-ratings/${slug}.csv`), "utf8");
  ok(pubCsv === toCsv(data), t("public CSV equals the data file"));
  eq(
    [data.matrix, data.title, data.method],
    [cfg.slug, cfg.title, cfg.method],
    t("slug, title and method match the config"),
  );
  eq(
    data.vendors.map((v) => [v.key, v.name, v.product]),
    cfg.vendors.map((v) => [v.key, v.name, v.product]),
    t("vendors match the config"),
  );
  for (const r of data.rows)
    eq(
      Object.keys(r.vendors),
      cfg.vendors.slice(1).map((v) => v.key),
      t(`${r.id}: competitor cells match the config`),
    );

  // Recompute equals published.
  const recomputed = scoreRows(
    data.rows,
    data.areas.map((a) => ({ id: a.id, name: a.name })),
    data.vendors,
  );
  eq(recomputed.summary, data.summary, t("committed summary equals a recomputation"));
  eq(recomputed.areas, data.areas, t("committed area scores equal a recomputation"));
  for (const v of data.vendors)
    eq(v.points, recomputed.totals[v.key], t(`committed points for ${v.key}`));
  for (const v of data.vendors)
    eq(
      v.percent,
      Math.round((100 * v.points) / data.summary.rows),
      t(`committed percent for ${v.key}`),
    );
  for (const r of data.rows) {
    if (r.scored !== Object.values(r.vendors).some((c) => c.status === "rated"))
      ok(false, t(`${r.id}: scored flag follows the competitor ratings`));
    eq(
      r.onam.points,
      { full: 1, partial: 0.5, none: 0, unknown: 0 }[r.onam.rating],
      t(`${r.id}: Onam points follow the rating`),
    );
  }

  // Forbidden-pattern scan.
  for (const r of data.rows) {
    const p = publicTextProblems(r.onam.public_note);
    ok(p.length === 0, t(`committed note ${r.id} is clean (${p.join("; ")})`));
  }
  ok(
    !/"(evidence|strengths|complaints|pricing|verified|gap)"\s*:/.test(pub),
    t("published JSON carries no internal fields"),
  );
  ok(
    !/\b(Estate|FinOps|DRM|CANDC|Anup|Navdrik)\b/.test(pub),
    t("published JSON names no retired product, person or Navdrik"),
  );
  ok(!/\bOnam AI\b/.test(pub), t("published JSON never says Onam AI"));
  ok(
    !/read-only by design|read-only in your cloud|write access/i.test(pub),
    t("no whole-product read-only claim"),
  );
  const prov = JSON.stringify(data.provenance);
  ok(
    !/\.(json|ya?ml)\b|\blead\b|scratchpad|\/tmp\//i.test(prov),
    t(`provenance carries no internal file names or notes: ${prov.slice(0, 80)}`),
  );

  // Unverified shown as not found; no vendor cell ever says No.
  for (const r of data.rows)
    for (const c of Object.values(r.vendors)) {
      if (c.status === "not_found")
        ok(
          c.points === 0 &&
            c.source_url === null &&
            c.source_urls.length === 0 &&
            c.shown === NOT_FOUND &&
            c.rating === null,
          t(`${r.id}: not-found cell scores 0 with no link`),
        );
      else
        ok(c.source_urls.length > 0 || c.rating === "none", t(`${r.id}: rated cell has a source`));
      if (c.source_url) ok(/^https?:\/\//.test(c.source_url), t(`${r.id}: source is a URL`));
    }
  ok(
    !/"shown":\s*"(No|Not supported|Missing)"/.test(pub),
    t("no vendor cell shown as No / Not supported / Missing"),
  );
  for (const r of data.rows)
    for (const [k, c] of Object.entries(r.vendors))
      for (const u of c.source_urls)
        ok(sourceAllowed(cfg, k, u), t(`${r.id} ${k}: allowed source host ${u}`));
  ok(
    data.rows.every((r) =>
      Object.values(r.vendors).every((c) => c.source_urls.every((u) => !u.includes(";"))),
    ),
    t("no joined URLs in a source"),
  );
  for (const r of data.rows.filter((x) => !x.scored))
    ok(
      Object.values(r.vendors).every((c) => c.status === "not_found"),
      t(`${r.id}: unscored only when no competitor is rated`),
    );

  // Config-driven labels.
  for (const [id, label] of Object.entries(cfg.label_overrides))
    eq(data.rows.find((r) => r.id === id)?.capability, label, t(`${id} label override`));
  eq(
    data.rows.filter((r) => r.onam_defined).map((r) => r.id),
    [...cfg.onam_defined_rows].sort(),
    t("Onam-defined rows labelled"),
  );

  // Every Onam full row has a Product Truth key (plan 6.3), cleared where the file is present.
  const notesFile = JSON.parse(readFileSync(join(DATA_DIR, `${slug}.onam-notes.json`), "utf8"))
    .rows as Record<string, { pt_key: string | null }>;
  const fullRows = data.rows.filter((r) => r.onam.rating === "full");
  for (const r of fullRows) {
    const key = notesFile[r.id]?.pt_key;
    ok(!!key, t(`${r.id}: Onam full row has a pt_key`));
    if (key && clearedKeys)
      ok(clearedKeys.has(key), t(`${r.id}: pt_key ${key} is a cleared Product Truth entry`));
  }
  console.log(
    `report: [${slug}] ${fullRows.filter((r) => notesFile[r.id]?.pt_key).length} of ${fullRows.length} Onam full rows carry a pt_key`,
  );
  return data;
}

const all = Object.fromEntries(slugs.map((sl) => [sl, checkMatrix(sl)]));

/* ------------------------------ threat-detection specifics ------------------------------ */
const data = all["threat-detection"];
const pub = readFileSync(
  join(here, "../public/data/capability-ratings/threat-detection.json"),
  "utf8",
);
const wizL3 = data.rows.find((r) => r.id === "L3")!.vendors.wiz;
eq(
  [wizL3.shown, wizL3.points, wizL3.source_url],
  [NOT_FOUND, 0, null],
  "Wiz L3 third-party source excluded: not found",
);
const allCopy =
  JSON.stringify(faqs(data)) + leaderSummary(data).join(" ") + llmsFullSection(data, "x") + pub;
ok(
  !/read-only by design|read-only in your cloud|write access/i.test(allCopy),
  "no whole-product read-only claim",
);
ok(!/\bOnam AI\b/.test(allCopy), "no old product name");
ok(!/threat detection expert/i.test(allCopy), "dates say re-checked, not expert review");
ok(
  !/leads in most areas/i.test(leaderSummary(data).join(" ")),
  "no 'leads in most areas' language",
);
ok(!/every detection/i.test(pub), "no 'every detection' wording");

/* --------------------------------------- copy --------------------------------------- */
const onam = data.vendors.find((v) => v.key === "onam")!;
const summary = leaderSummary(data).join(" ");
ok(
  summary.includes(`Onam has the highest overall score: ${onam.percent}%`) ||
    summary.includes(`Onam scores ${onam.percent}%`),
  "leader summary carries the computed Onam percent",
);
ok(
  summary.includes(`top or tied in ${data.summary.top_or_tied} of the ${data.summary.areas} areas`),
  "leader summary carries computed area counts",
);
ok(
  summary.includes(`leads outright in ${data.summary.leads}`),
  "leader summary carries computed lead count",
);
const faqText = JSON.stringify(faqs(data));
ok(
  leaderSummary(data)[0].startsWith("Onam finds cloud threats and fixes them"),
  "fix lead comes first",
);
ok(
  /only after you approve that exact change/.test(faqText),
  "first FAQ answer carries the approved Agentic SOC wording",
);
ok(
  !/automatic(ally)? (fix|contain)|auto-run|emergency containment/i.test(faqText + summary),
  "no automated containment or auto-run claim",
);
ok(
  !/one area where others lead is response/i.test(summary) ||
    data.summary.behind_areas.length === 1,
  "behind sentence follows the data",
);
eq(
  behindSentence({ ...data, summary: { ...data.summary, behind_areas: [] } }),
  "No other vendor leads Onam in any area.",
  "behind sentence, none",
);
const facts: number[] = factNumbers(
  readFileSync(join(here, "../src/lib/product-facts.ts"), "utf8"),
);
for (const line of `${llmsBlock(data, "https://www.onamsecurity.com")}\n${llmsFullSection(data, "https://www.onamsecurity.com")}`.split(
  "\n",
)) {
  const h = findCounts(line, { facts }) as { match: string }[];
  ok(
    h.length === 0,
    `llms line passes the copy rule: ${line.slice(0, 80)} (${h.map((x) => x.match).join(", ")})`,
  );
}

console.log(`capability data tests: ${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
