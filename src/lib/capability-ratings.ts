/**
 * Capability ratings: types, scoring and the public-text rule, shared by the generator
 * (scripts/build-capability-data.ts), its tests (scripts/test-capability-data.ts) and the
 * /compare/capabilities pages.
 *
 * Method (owner, 28 Dec 2026; plan CAPABILITY-COMPARISON-PLAN-2026-12-28.md, sections 3.5 and 4.4):
 * - full = 1 point, partial = 0.5, anything else 0;
 * - a competitor row without a verified public source (or rated "unknown") scores 0 and is shown
 *   as "Not found in public sources", never as "not supported";
 * - Onam rows score as rated;
 * - every scored row counts for every vendor, so each vendor is scored out of the same total;
 * - a row where no competitor has a verified rating is shown as "competitors not yet researched"
 *   (lead, 29 Dec 2026) and left out of every score and area count, until a re-read verifies a
 *   source for it.
 *
 * Nothing in this file knows a score: every number on the pages is computed from the data.
 */

export type Rating = "full" | "partial" | "none" | "unknown";

export const POINTS: Record<Rating, number> = { full: 1, partial: 0.5, none: 0, unknown: 0 };

export const NOT_FOUND = "Not found in public sources";
export const NOT_RESEARCHED = "Competitors not yet researched; not scored";
export const ONAM_DEFINED = "Onam-defined capability";

/** Vendor keys come from each matrix's config; "onam" is always the first column. */
export type VendorKey = string;
export type CompetitorKey = string;
export const ONAM_KEY = "onam";

export type VendorInfo = {
  key: VendorKey;
  /** Name used in tables and copy. */
  name: string;
  /** What exactly was rated (method section). */
  product: string;
};

/**
 * One config per matrix: src/data/capability-ratings/<slug>.config.json. It holds everything that
 * differs between matrices, so neither the generator nor this library knows a vendor list or a slug.
 */
export type MatrixConfig = {
  /** URL and file slug (the page is /compare/capabilities/<slug>). */
  slug: string;
  /** Dataset title. */
  title: string;
  /** Column order on the pages; Onam first, then the competitors (plan section 3.4). */
  vendors: VendorInfo[];
  /**
   * Where a verified competitor source may live, per competitor: the vendor's own named hosts.
   * Each entry is an exact host ("www." is ignored) or a host plus path prefix
   * ("github.com/orcasecurity/orca-skills"); never a bare domain suffix or wildcard.
   */
  source_hosts: Record<CompetitorKey, string[]>;
  /** Cloud providers' official named hosts, allowed for every competitor (claims audit, 29 Dec 2026). */
  cloud_provider_hosts: string[];
  /** Public capability labels that differ from the source matrix wording. */
  label_overrides: Record<string, string>;
  /** Rows Onam added to the matrix after the first competitor read. */
  onam_defined_rows: string[];
  /** Method lines published with the data, in order; every line of METHOD_CORE must be among them. */
  method: string[];
};

/** Method lines every matrix publishes (owner, 28 Dec 2026; plan sections 3.5 and 4.4). */
export const METHOD_CORE = [
  "Full = 1 point, partial = 0.5, otherwise 0. Every scored row counts for every vendor.",
  "Competitors are rated only from each vendor's own public documentation, product and marketplace pages, or the cloud provider's official pages, each with a link and a read date.",
  `A competitor row with no verified public source scores 0 and is shown as "${NOT_FOUND}". That means we could not find it, not that the product lacks it.`,
  `A row where no competitor has a verified rating is marked "${NOT_RESEARCHED}" and is left out of every score and area count.`,
  "A third-party page alone is not accepted as a source; such a cell shows \"Not found in public sources\".",
  "Onam is rated from the running product on Onam's own cloud environments. A row is full only when the capability works live, not when it is only built.",
];

/** Competitor columns of a config or of published data, in column order. */
export const competitorsOf = (x: { vendors: VendorInfo[] }) => x.vendors.filter((v) => v.key !== ONAM_KEY);

/** Display name of a vendor in a config or in published data. */
export const vendorNameIn = (x: { vendors: { key: string; name: string }[] }, k: VendorKey) =>
  x.vendors.find((v) => v.key === k)!.name;

/* ------------------------------- published data shape ------------------------------- */

export type OnamCell = {
  rating: Rating;
  points: number;
  shown: string;
  public_note: string;
  public_link: string | null;
};

export type VendorCell = {
  /** "rated" = verified public source; "not_found" = no verified public source. */
  status: "rated" | "not_found";
  rating: Rating | null;
  points: number;
  shown: string;
  /** First source URL (kept for simple consumers). */
  source_url: string | null;
  /** Every source URL for the cell. */
  source_urls: string[];
  read_on: string;
};

export type MatrixRow = {
  id: string;
  area: string;
  capability: string;
  /** False when no competitor has a verified rating: shown, never scored. */
  scored: boolean;
  /** A capability Onam added to the matrix after the first competitor read. */
  onam_defined: boolean;
  onam: OnamCell;
  vendors: Record<CompetitorKey, VendorCell>;
};

export type AreaResult = "lead" | "tie" | "behind";

export type AreaScore = {
  id: string;
  name: string;
  /** Scored rows in the area. */
  rows: number;
  /** Rows shown but not scored (Onam-defined, competitors not yet researched). */
  unscored_rows: number;
  points: Record<VendorKey, number>;
  best_other: { points: number; vendors: CompetitorKey[] };
  result: AreaResult;
};

export type VendorScore = {
  key: VendorKey;
  name: string;
  product: string;
  points: number;
  rows: number;
  percent: number;
  /** Onam: scored rows rated. Competitors: scored rows with a verified public source. */
  rows_with_public_source: number;
  /** Onam: the rated-on date. Competitors: the latest read date across rows. */
  rated_on: string;
  read_on_first: string;
  read_on_last: string;
};

export type MatrixSummary = {
  /** Scored rows (the denominator of every percent). */
  rows: number;
  /** All rows shown in the table. */
  rows_shown: number;
  unscored_rows: string[];
  /** Areas with at least one scored row. */
  areas: number;
  top_or_tied: number;
  leads: number;
  behind_areas: string[];
  /** Vendor keys, highest points first. */
  ranking: VendorKey[];
};

export type MatrixData = {
  matrix: string;
  title: string;
  scored_on: string;
  licence: { name: string; url: string };
  publisher: string;
  method: string[];
  provenance: {
    /** What the data was built from, by description and SHA-256 (no internal file names). */
    inputs: { name: string; sha256: string; rows?: number }[];
  };
  vendors: VendorScore[];
  areas: AreaScore[];
  summary: MatrixSummary;
  rows: MatrixRow[];
};

/* ------------------------------------- scoring -------------------------------------- */

const round1 = (n: number) => Math.round(n * 10) / 10;

export function ratingWord(r: Rating | null): string {
  if (r === "full") return "Full";
  if (r === "partial") return "Partial";
  if (r === "none") return "None";
  return NOT_FOUND;
}

export function normaliseRating(v: string): Rating {
  const s = String(v).trim().toLowerCase();
  if (s === "full" || s === "partial" || s === "none" || s === "unknown") return s;
  throw new Error(`unknown rating "${v}"`);
}

/**
 * A competitor cell as published. Only a verified row with a known rating is "rated".
 * A verified "none" is rated (researched) but is shown as not found: no vendor row is ever
 * labelled "No" or "Not supported" (plan 4.4).
 */
export function vendorCell(input: {
  rating: string;
  verified?: boolean;
  source?: string;
  read_on: string;
}): VendorCell {
  const r = normaliseRating(input.rating);
  const verified = input.verified === true && r !== "unknown";
  if (!verified) {
    return { status: "not_found", rating: null, points: 0, shown: NOT_FOUND, source_url: null, source_urls: [], read_on: input.read_on };
  }
  const urls = (input.source ?? "").split(/\s*;\s*/).map((u) => u.trim()).filter(Boolean);
  return {
    status: "rated",
    rating: r,
    points: POINTS[r],
    shown: r === "none" ? NOT_FOUND : ratingWord(r),
    source_url: r === "none" ? null : (urls[0] ?? null),
    source_urls: r === "none" ? [] : urls,
    read_on: input.read_on,
  };
}

/** A row is scored only when at least one competitor has a verified rating on it. */
export const isResearched = (vendors: Record<CompetitorKey, VendorCell>) =>
  Object.values(vendors).some((c) => c.status === "rated");

/** Area sums, results and per-vendor totals from the scored rows. */
export function scoreRows(
  rows: MatrixRow[],
  areaNames: { id: string; name: string }[],
  vendors: { key: VendorKey }[],
): { areas: AreaScore[]; totals: Record<VendorKey, number>; summary: MatrixSummary } {
  const keys = vendors.map((v) => v.key);
  if (keys[0] !== ONAM_KEY) throw new Error(`scoreRows: the first vendor must be "${ONAM_KEY}"`);
  const competitors = vendors.filter((v) => v.key !== ONAM_KEY);
  const zero = () => Object.fromEntries(keys.map((k) => [k, 0])) as Record<VendorKey, number>;
  const totals = zero();
  const areas: AreaScore[] = [];
  for (const a of areaNames) {
    const inArea = rows.filter((r) => r.area === a.id);
    const scored = inArea.filter((r) => r.scored);
    const points = zero();
    for (const r of scored) {
      points.onam += r.onam.points;
      for (const c of competitors) points[c.key] += r.vendors[c.key].points;
    }
    for (const k of keys) {
      points[k] = round1(points[k]);
      totals[k] += points[k];
    }
    const best = Math.max(...competitors.map((c) => points[c.key]));
    const bestVendors = competitors.filter((c) => points[c.key] === best).map((c) => c.key);
    const result: AreaResult = points.onam > best ? "lead" : points.onam === best ? "tie" : "behind";
    areas.push({
      id: a.id,
      name: a.name,
      rows: scored.length,
      unscored_rows: inArea.length - scored.length,
      points,
      best_other: { points: best, vendors: bestVendors },
      result,
    });
  }
  for (const k of keys) totals[k] = round1(totals[k]);
  const counted = areas.filter((a) => a.rows > 0);
  const ranking = [...keys].sort((x, y) => totals[y] - totals[x] || keys.indexOf(x) - keys.indexOf(y));
  return {
    areas,
    totals,
    summary: {
      rows: rows.filter((r) => r.scored).length,
      rows_shown: rows.length,
      unscored_rows: rows.filter((r) => !r.scored).map((r) => r.id),
      areas: counted.length,
      top_or_tied: counted.filter((a) => a.result !== "behind").length,
      leads: counted.filter((a) => a.result === "lead").length,
      behind_areas: counted.filter((a) => a.result === "behind").map((a) => a.id),
      ranking,
    },
  };
}

/** Whole-number percent, the same rounding for every vendor. */
export const percentOf = (points: number, rows: number) => (rows ? Math.round((100 * points) / rows) : 0);

/* ---------------------------------- public-text rule --------------------------------- */

/**
 * Plan section 4.3: an Onam public note never carries internal detail. Each entry names what
 * it catches. The generator refuses to write data that breaks this rule.
 */
export const FORBIDDEN_PATTERNS: { why: string; re: RegExp }[] = [
  { why: "code path or file name", re: /\b[\w.-]+\/[\w./-]+|\b[\w-]+\.(py|ts|tsx|js|mjs|go|sql|ya?ml|json|md|sh)\b/i },
  { why: "PR or issue number", re: /#\d+|\bPR\s*\d+|\bpull\/\d+/i },
  { why: "switch or flag name", re: /\b[A-Z][A-Z0-9]*_[A-Z0-9_]+\b|_ENABLED\b|_MODE\b/ },
  { why: "migration id", re: /\b(rules_db|di|cdr|tw|ti)_\d+/i },
  { why: "internal table name", re: /\b\w+_table_\w+|\bthreat_engine\w*|\bcdr_\w+/i },
  { why: "commit SHA or hex id", re: /\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/i },
  { why: "cloud account, project or other long number", re: /\b\d{5,}\b/ },
  { why: "task id", re: /\b(TC|TCIEM|TW|CIEM)-\d+|\br\d+-[a-z]\b/i },
  { why: "internal resource name", re: /\bonam-[a-z0-9]+(-[a-z0-9]+)+\b/i },
  { why: "person or tenant name", re: /\b(Anup|Yadav|LGTech|LG\s?Tech|CANDC)\b/i },
  { why: "internal codename or runtime note", re: /\bNavdrik\b|\bshadow\b/i },
  { why: "retired product name", re: /\bEstate\b|\bFinOps\b|\bDRM\b/ },
  { why: "model or quota detail", re: /\bNova\s?Pro\b|\bBedrock access\b|\bquota\b|\bprompt v\d/i },
  { why: "cost", re: /[$€£₹]\s?\d/ },
  {
    why: "count of rules, events, techniques or alerts",
    re: /\b\d[\d,.]*\s*[kKM]?\+?\s+(?:of\s+\d+\s+)?(?:[\w-]+\s+){0,2}(rules?|events?|indicators?|alerts?|detections?|findings?|verdicts?|incidents?|playbooks?|techniques?)\b/i,
  },
  { why: "SIEM not proven as a push destination", re: /\b(Splunk|QRadar)\b/i },
  { why: "owner decision note", re: /\bowner\b/i },
  { why: "retired whole-product read-only claim", re: /\bread-only (by design|in your cloud)|\bwrite access\b/i },
  { why: "old product name (now Onam Agentic SOC)", re: /\bOnam AI\b/ },
  { why: "retention period (changeable fact)", re: /\bfor (up to )?(a|one|\d+) (year|days?|months?)\b/i },
];

/** Problems in one public text: an empty list means it is clean. */
export function publicTextProblems(text: string): string[] {
  const out: string[] = [];
  if (!text || !text.trim()) return ["empty note"];
  for (const p of FORBIDDEN_PATTERNS) {
    const m = p.re.exec(text);
    if (m) out.push(`${p.why}: "${m[0]}"`);
  }
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (words > 30) out.push(`too long: ${words} words (about 25 or fewer)`);
  return out;
}

/* ------------------------------------ formatting ------------------------------------ */

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "2026-12-25" -> "25 December 2026". */
export function longDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "2026-12-25" -> "25 Dec 2026". */
export function shortDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
}

/** 7 -> "7", 4.5 -> "4.5". */
export const pts = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

/** ["Wiz", "Cortex Cloud", "Orca"] -> "Wiz, Cortex Cloud and Orca". */
export function listJoin(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}
