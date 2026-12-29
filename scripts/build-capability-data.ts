/**
 * Builds the published capability-ratings data for /compare/capabilities/threat-detection.
 *
 * Run by hand by the maker (not by `npm run build`), then commit the three outputs:
 *
 *   npx tsx scripts/build-capability-data.ts --ratings <dir> [--sme <file>] [--rereads <file>]
 *       [--scored-on YYYY-MM-DD]
 *
 * <dir> holds the matrix export from the private gap repo (threat-detection-intel/matrix):
 * features.yaml and r-onam.json, r-wiz.json, r-cortex.json, r-orca.json, r-crowdstrike.json,
 * r-defender.json. If <dir> also holds sme-verdicts.json or vendor-rereads.json, they are
 * applied without the flags. Both override files are optional:
 *   sme-verdicts.json    {"<rowId>": {"rating": "full|partial|none", "public_note": "..."}}
 *                        threat-detection expert verdicts on Onam rows; they replace the rating
 *                        and the public note.
 *   vendor-rereads.json  {"<wiz|cortex|orca|crowdstrike|defender>": {"<rowId>": {"rating": ...,
 *                        "evidence": ..., "source": "<url>", "verified": true|false,
 *                        "read_on": "YYYY-MM-DD"}}}
 *                        competitor re-reads; each replaces that vendor's row.
 *
 * Outputs (all computed; nothing on the pages is typed by hand):
 *   src/data/capability-ratings/threat-detection.json     imported by the pages and llms files
 *   public/data/capability-ratings/threat-detection.json  download
 *   public/data/capability-ratings/threat-detection.csv   download
 *
 * Stripped on the way (plan section 4.2): vendor strengths, complaints, pricing and evidence
 * text, the verified flag (it becomes the display rule), all Onam evidence, source and gap text.
 * Onam public notes come from src/data/capability-ratings/threat-detection.onam-notes.json or
 * from the expert verdicts, and every note must pass publicTextProblems(): the script refuses
 * to write data that carries internal detail.
 *
 * exit 0 written, 1 bad input or a note broke the public-text rule.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  COMPETITORS,
  NOT_RESEARCHED,
  POINTS,
  VENDORS,
  type CompetitorKey,
  type MatrixData,
  type MatrixRow,
  type VendorCell,
  type VendorKey,
  type VendorScore,
  isResearched,
  normaliseRating,
  percentOf,
  publicTextProblems,
  ratingWord,
  scoreRows,
  vendorCell,
} from "../src/lib/capability-ratings";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "..");
const MATRIX = "threat-detection";
const NOTES_FILE = join(repo, "src/data/capability-ratings/threat-detection.onam-notes.json");

/** Public capability labels that differ from the source matrix wording (lead, 29 Dec 2026). */
export const LABEL_OVERRIDES: Record<string, string> = {
  E7: "MITRE ATT&CK mapping on detections",
};

/** Rows Onam added to the matrix on 19 Dec 2026, after the first competitor read (lead, 29 Dec 2026). */
export const ONAM_DEFINED_ROWS = ["E8", "H7", "H8"];

/**
 * Competitor sources not accepted as the vendor's own public documentation. The cell renders
 * as "Not found in public sources" until a vendor-owned (or cloud-provider) page is recorded.
 */
export const SOURCE_EXCLUSIONS: { vendor: CompetitorKey; row: string; reason: string }[] = [
  {
    vendor: "wiz",
    row: "L3",
    reason:
      "The only source in the data is a third-party integration page (elastic.co), not a Wiz-owned or cloud-provider page (lead, 29 Dec 2026). No Wiz-owned page was found in the data.",
  },
];

/* ------------------------------------ inputs ------------------------------------ */

export type Feature = { id: string; name: string };
export type Area = { id: string; name: string; features: Feature[] };

/**
 * features.yaml is a fixed, flat shape (areas -> id, name, features: [{id, name}]). Parsed
 * here so the build needs no YAML dependency; the row count is checked against r-onam.json.
 */
export function parseFeatures(yaml: string): Area[] {
  const areas: Area[] = [];
  let cur: Area | null = null;
  for (const raw of yaml.split("\n")) {
    const line = raw.replace(/\s+#.*$/, "");
    let m = /^\s*-\s*id:\s*([A-Z])\s*$/.exec(line);
    if (m) {
      cur = { id: m[1], name: "", features: [] };
      areas.push(cur);
      continue;
    }
    m = /^\s+name:\s*(.+?)\s*$/.exec(line);
    if (m && cur && !cur.name) {
      cur.name = m[1].replace(/^"|"$/g, "");
      continue;
    }
    m = /^\s*-\s*\{\s*id:\s*([A-Z]\d+)\s*,\s*name:\s*"((?:[^"\\]|\\.)*)"\s*\}/.exec(line);
    if (m && cur) cur.features.push({ id: m[1], name: m[2].replace(/\\"/g, '"') });
  }
  if (!areas.length || areas.some((a) => !a.name || !a.features.length))
    throw new Error("features.yaml: could not read areas and features");
  return areas;
}

type RawRow = { rating: string; evidence?: string; source?: string; verified?: boolean; read_on?: string };
type RawVendor = { vendor: string; rated_on: string; ratings: Record<string, RawRow> };
export type SmeVerdicts = Record<string, { rating: string; public_note?: string }>;
export type Rereads = Partial<Record<CompetitorKey, Record<string, RawRow>>>;
export type OnamNotes = Record<string, { public_note: string; public_link: string | null; pt_key: string | null }>;

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/* ------------------------------------- build ------------------------------------- */

export type BuildInput = {
  areas: Area[];
  raw: Record<VendorKey, RawVendor>;
  notes: OnamNotes;
  sme?: SmeVerdicts;
  rereads?: Rereads;
  scoredOn: string;
  smeReviewedOn?: string;
  provenance?: Omit<MatrixData["provenance"], "source_exclusions">;
};

export function buildMatrix(input: BuildInput): { data: MatrixData; warnings: string[] } {
  const { areas, raw, notes, sme = {}, rereads = {}, scoredOn } = input;
  const warnings: string[] = [];
  const problems: string[] = [];
  const allIds = new Set(areas.flatMap((a) => a.features.map((f) => f.id)));

  for (const id of Object.keys(sme)) if (!allIds.has(id)) problems.push(`sme-verdicts: unknown row ${id}`);
  for (const [v, rows] of Object.entries(rereads)) {
    if (!COMPETITORS.some((c) => c.key === v)) {
      problems.push(`vendor-rereads: unknown vendor "${v}"`);
      continue;
    }
    for (const [id, r] of Object.entries(rows ?? {})) {
      if (!allIds.has(id)) problems.push(`vendor-rereads: ${v} unknown row ${id}`);
      if (r.verified === true && !/^https?:\/\//.test(r.source ?? ""))
        problems.push(`vendor-rereads: ${v} ${id} verified without an http(s) source`);
      if (r.read_on && !ISO.test(r.read_on)) problems.push(`vendor-rereads: ${v} ${id} read_on not YYYY-MM-DD`);
      try {
        normaliseRating(r.rating);
      } catch {
        problems.push(`vendor-rereads: ${v} ${id} bad rating "${r.rating}"`);
      }
    }
  }

  const rows: MatrixRow[] = [];
  for (const a of areas) {
    for (const f of a.features) {
      const o = raw.onam.ratings[f.id];
      if (!o) {
        problems.push(`r-onam.json: no rating for ${f.id}`);
        continue;
      }
      const verdict = sme[f.id];
      const rating = normaliseRating(verdict?.rating ?? o.rating);
      if (verdict && normaliseRating(verdict.rating) !== normaliseRating(o.rating) && !verdict.public_note)
        warnings.push(`${f.id}: expert changed the rating without a public note; the committed note is used`);
      const note = verdict?.public_note ?? notes[f.id]?.public_note ?? "";
      for (const p of publicTextProblems(note)) problems.push(`${f.id} Onam public note: ${p}`);
      if (rating === "unknown") problems.push(`${f.id}: Onam rows must be rated`);

      const vendors = {} as Record<CompetitorKey, VendorCell>;
      for (const c of COMPETITORS) {
        const re = rereads[c.key]?.[f.id];
        const base = raw[c.key].ratings[f.id];
        const src = re ?? base;
        const excluded = SOURCE_EXCLUSIONS.some((x) => x.vendor === c.key && x.row === f.id);
        vendors[c.key] = src
          ? vendorCell({
              rating: src.rating,
              verified: excluded ? false : src.verified,
              source: src.source,
              read_on: re?.read_on ?? raw[c.key].rated_on,
            })
          : vendorCell({ rating: "unknown", read_on: raw[c.key].rated_on });
      }
      rows.push({
        id: f.id,
        area: a.id,
        capability: LABEL_OVERRIDES[f.id] ?? f.name,
        scored: isResearched(vendors),
        onam_defined: ONAM_DEFINED_ROWS.includes(f.id),
        onam: {
          rating,
          points: POINTS[rating],
          shown: ratingWord(rating),
          public_note: note,
          public_link: notes[f.id]?.public_link ?? null,
        },
        vendors,
      });
    }
  }
  if (problems.length) {
    const err = new Error(`capability data refused:\n  ${problems.join("\n  ")}`);
    (err as Error & { problems: string[] }).problems = problems;
    throw err;
  }

  const { areas: areaScores, totals, summary } = scoreRows(rows, areas);
  const scoredRows = rows.filter((r) => r.scored);
  const vendors: VendorScore[] = VENDORS.map((v) => {
    if (v.key === "onam") {
      return {
        key: v.key,
        name: v.name,
        product: v.product,
        points: totals.onam,
        rows: summary.rows,
        percent: percentOf(totals.onam, summary.rows),
        rows_with_public_source: scoredRows.length,
        rated_on: raw.onam.rated_on,
        read_on_first: raw.onam.rated_on,
        read_on_last: input.smeReviewedOn ?? raw.onam.rated_on,
      };
    }
    const cells = rows.map((r) => r.vendors[v.key as CompetitorKey]);
    const dates = cells.map((c) => c.read_on).sort();
    return {
      key: v.key,
      name: v.name,
      product: v.product,
      points: totals[v.key],
      rows: summary.rows,
      percent: percentOf(totals[v.key], summary.rows),
      rows_with_public_source: scoredRows.filter((r) => r.vendors[v.key as CompetitorKey].status === "rated").length,
      rated_on: dates.at(-1)!,
      read_on_first: dates[0],
      read_on_last: dates.at(-1)!,
    };
  });

  const data: MatrixData = {
    matrix: MATRIX,
    title: "Cloud threat detection and response capability ratings",
    scored_on: scoredOn,
    licence: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    publisher: "Onam Security",
    method: [
      "Full = 1 point, partial = 0.5, otherwise 0. Every scored row counts for every vendor.",
      "Competitors are rated only from public documentation, product pages and public marketplace or partner pages, each with a link and a read date.",
      `A competitor row with no verified public source scores 0 and is shown as "Not found in public sources". That means we could not find it, not that the product lacks it.`,
      `A row where no competitor has a verified rating is marked "${NOT_RESEARCHED}" and is left out of every score and area count.`,
      "The Onam column covers both Onam products, Onam Security and Onam Agentic SOC. A competitor capability that needs a separately licensed product of that vendor is rated partial, unless that product is the vendor's own AI or SOC offering (for example CrowdStrike Charlotte AI, rated full).",
      "Competitor sources must be the vendor's own public pages or a cloud provider's pages. A third-party page alone is not accepted, and the cell shows \"Not found in public sources\".",
      "Onam is rated from the running product on Onam's own cloud environments. A row is full only when the capability works live, not when it is only built.",
    ],
    provenance: { ...(input.provenance ?? { source_files: [], overrides: [] }), source_exclusions: SOURCE_EXCLUSIONS },
    vendors,
    areas: areaScores,
    summary,
    rows,
  };
  return { data, warnings };
}

/* -------------------------------------- CSV -------------------------------------- */

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(d: MatrixData): string {
  const areaName = new Map(d.areas.map((a) => [a.id, a.name]));
  const head = [
    "matrix", "row_id", "area_id", "area", "capability", "scored", "onam_defined", "vendor",
    "rating_shown", "points", "source_url", "read_on", "public_note",
  ];
  const lines = [head.join(",")];
  for (const r of d.rows) {
    const onamDate = d.vendors.find((v) => v.key === "onam")!.read_on_last;
    lines.push(
      [d.matrix, r.id, r.area, areaName.get(r.area), r.capability, r.scored, r.onam_defined, "Onam", r.onam.shown,
        r.onam.points, "", onamDate, r.onam.public_note].map(csvCell).join(","),
    );
    for (const c of COMPETITORS) {
      const cell = r.vendors[c.key];
      lines.push(
        [d.matrix, r.id, r.area, areaName.get(r.area), r.capability, r.scored, r.onam_defined, c.name, cell.shown,
          cell.points, cell.source_url, cell.read_on, ""].map(csvCell).join(","),
      );
    }
  }
  return `${lines.join("\n")}\n`;
}

/* -------------------------------------- CLI -------------------------------------- */

const sha256 = (p: string) => createHash("sha256").update(readFileSync(p)).digest("hex");

function readJson<T>(p: string): T {
  try {
    return JSON.parse(readFileSync(p, "utf8")) as T;
  } catch (e) {
    throw new Error(`${p}: not valid JSON (${(e as Error).message}). If it is still being written, re-run when it is complete.`);
  }
}

function main() {
  const args = process.argv.slice(2);
  const opt = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const dir = opt("--ratings") ?? process.env.CAP_RATINGS_DIR;
  if (!dir) {
    console.error("usage: npx tsx scripts/build-capability-data.ts --ratings <dir> [--sme <file>] [--rereads <file>] [--scored-on YYYY-MM-DD]");
    process.exit(1);
  }
  const smePath = opt("--sme") ?? (existsSync(join(dir, "sme-verdicts.json")) ? join(dir, "sme-verdicts.json") : undefined);
  const rereadsPath =
    opt("--rereads") ?? (existsSync(join(dir, "vendor-rereads.json")) ? join(dir, "vendor-rereads.json") : undefined);
  const scoredOn = opt("--scored-on") ?? new Date().toISOString().slice(0, 10);
  if (!ISO.test(scoredOn)) throw new Error("--scored-on must be YYYY-MM-DD");

  const featuresPath = join(dir, "features.yaml");
  const areas = parseFeatures(readFileSync(featuresPath, "utf8"));
  const raw = {} as Record<VendorKey, RawVendor>;
  const sourceFiles = [{ file: "features.yaml", sha256: sha256(featuresPath) }];
  for (const v of VENDORS) {
    const p = join(dir, `r-${v.key}.json`);
    raw[v.key] = readJson<RawVendor>(p);
    sourceFiles.push({ file: basename(p), sha256: sha256(p) });
  }
  const notes = readJson<{ rows: OnamNotes }>(NOTES_FILE).rows;
  const overrides: MatrixData["provenance"]["overrides"] = [];
  let sme: SmeVerdicts | undefined;
  let smeReviewedOn: string | undefined;
  if (smePath) {
    sme = readJson<SmeVerdicts>(smePath);
    smeReviewedOn = statSync(smePath).mtime.toISOString().slice(0, 10);
    overrides.push({ file: "sme-verdicts.json", sha256: sha256(smePath), rows_applied: Object.keys(sme).length });
  }
  let rereads: Rereads | undefined;
  if (rereadsPath) {
    rereads = readJson<Rereads>(rereadsPath);
    const n = Object.values(rereads).reduce((s, r) => s + Object.keys(r ?? {}).length, 0);
    overrides.push({ file: "vendor-rereads.json", sha256: sha256(rereadsPath), rows_applied: n });
  }

  const { data, warnings } = buildMatrix({
    areas, raw, notes, sme, rereads, scoredOn, smeReviewedOn,
    provenance: { source_files: sourceFiles, overrides },
  });
  for (const w of warnings) console.warn(`warning: ${w}`);

  const json = `${JSON.stringify(data, null, 2)}\n`;
  const outs = [
    [join(repo, "src/data/capability-ratings", `${MATRIX}.json`), json],
    [join(repo, "public/data/capability-ratings", `${MATRIX}.json`), json],
    [join(repo, "public/data/capability-ratings", `${MATRIX}.csv`), toCsv(data)],
  ] as const;
  for (const [p, body] of outs) {
    mkdirSync(dirname(p), { recursive: true });
    writeFileSync(p, body);
  }
  const s = data.summary;
  console.log(
    `capability data written: ${s.rows} scored rows of ${s.rows_shown} (not researched: ${s.unscored_rows.join(", ") || "none"}); ` +
      `top or tied in ${s.top_or_tied} of ${s.areas} areas, leads in ${s.leads}; behind: ${s.behind_areas.join(", ") || "none"}`,
  );
  for (const v of data.vendors)
    console.log(`  ${v.name}: ${v.points} of ${v.rows} = ${v.percent}% (public source rows ${v.rows_with_public_source}; read ${v.read_on_first}..${v.read_on_last})`);
  console.log(`  overrides: ${overrides.map((o) => `${o.file} (${o.rows_applied} rows)`).join(", ") || "none"}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
}
