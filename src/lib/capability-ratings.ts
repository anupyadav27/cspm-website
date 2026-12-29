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

export type VendorKey = "onam" | "wiz" | "cortex" | "orca" | "crowdstrike" | "defender";
export type CompetitorKey = Exclude<VendorKey, "onam">;

export type VendorInfo = {
  key: VendorKey;
  /** Name used in tables and copy. */
  name: string;
  /** What exactly was rated (method section). */
  product: string;
};

/** Column order on the pages (plan section 3.4). */
export const VENDORS: VendorInfo[] = [
  { key: "onam", name: "Onam", product: "Onam Security with Onam Agentic SOC" },
  { key: "wiz", name: "Wiz", product: "Wiz Defend with the Wiz Runtime Sensor" },
  { key: "cortex", name: "Cortex Cloud", product: "Cortex Cloud (Palo Alto Networks)" },
  { key: "orca", name: "Orca Security", product: "Orca Security (CDR and Orca Sensor)" },
  { key: "crowdstrike", name: "CrowdStrike", product: "CrowdStrike Falcon Cloud Security" },
  {
    key: "defender",
    name: "Microsoft Defender for Cloud",
    product: "Microsoft Defender for Cloud, with Defender XDR where that is how it delivers the feature",
  },
];

export const COMPETITORS = VENDORS.filter((v) => v.key !== "onam") as (VendorInfo & { key: CompetitorKey })[];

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
  COMPETITORS.some((c) => vendors[c.key].status === "rated");

/** Area sums, results and per-vendor totals from the scored rows. */
export function scoreRows(
  rows: MatrixRow[],
  areaNames: { id: string; name: string }[],
): { areas: AreaScore[]; totals: Record<VendorKey, number>; summary: MatrixSummary } {
  const keys = VENDORS.map((v) => v.key);
  const zero = () => Object.fromEntries(keys.map((k) => [k, 0])) as Record<VendorKey, number>;
  const totals = zero();
  const areas: AreaScore[] = [];
  for (const a of areaNames) {
    const inArea = rows.filter((r) => r.area === a.id);
    const scored = inArea.filter((r) => r.scored);
    const points = zero();
    for (const r of scored) {
      points.onam += r.onam.points;
      for (const c of COMPETITORS) points[c.key] += r.vendors[c.key].points;
    }
    for (const k of keys) {
      points[k] = round1(points[k]);
      totals[k] += points[k];
    }
    const best = Math.max(...COMPETITORS.map((c) => points[c.key]));
    const bestVendors = COMPETITORS.filter((c) => points[c.key] === best).map((c) => c.key);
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

export const vendorName = (k: VendorKey) => VENDORS.find((v) => v.key === k)!.name;
