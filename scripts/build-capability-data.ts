/**
 * Builds the published capability-ratings data for one matrix (/compare/capabilities/<slug>).
 *
 * Run by hand by the maker (not by `npm run build`), then commit the three outputs:
 *
 *   npx tsx scripts/build-capability-data.ts --matrix <slug> --ratings <dir> [--sme <file>]
 *       [--rereads <file>] [--scored-on YYYY-MM-DD]
 *
 * Everything that differs between matrices lives in the matrix config,
 * src/data/capability-ratings/<slug>.config.json (type MatrixConfig): slug, title, vendor list and
 * product names, allowed source hosts (named hosts, optionally with a path prefix), label
 * overrides, Onam-defined rows and the published method. This script knows no vendor or slug.
 *
 * <dir> holds the matrix export from the private gap repo: features.yaml and one
 * r-<vendor key>.json per vendor in the config (r-onam.json first). If <dir> also holds
 * sme-verdicts.json or vendor-rereads.json, they are applied without the flags. Both are optional:
 *   sme-verdicts.json    {"<rowId>": {"rating": "full|partial|none", "public_note": "..."}}
 *                        expert verdicts on Onam rows; they replace the rating and the public note.
 *   vendor-rereads.json  {"<competitor key>": {"<rowId>": {"rating": ..., "evidence": ...,
 *                        "source": "<url>", "verified": true|false, "read_on": "YYYY-MM-DD"}}}
 *                        competitor re-reads; each replaces that vendor's row.
 *
 * Outputs (all computed; nothing on the pages is typed by hand):
 *   src/data/capability-ratings/<slug>.json     imported by the pages and llms files
 *   public/data/capability-ratings/<slug>.json  download
 *   public/data/capability-ratings/<slug>.csv   download
 *
 * Stripped on the way (plan section 4.2): vendor strengths, complaints, pricing and evidence
 * text, the verified flag (it becomes the display rule), all Onam evidence, source and gap text.
 * Onam public notes come from src/data/capability-ratings/<slug>.onam-notes.json or from the
 * expert verdicts, and every note must pass publicTextProblems(): the script refuses to write
 * data that carries internal detail.
 *
 * exit 0 written, 1 bad input, bad config or a note broke the public-text rule.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  METHOD_CORE,
  ONAM_KEY,
  POINTS,
  type CompetitorKey,
  type MatrixConfig,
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
  competitorsOf,
  vendorCell,
} from "../src/lib/capability-ratings";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "..");
export const CONFIG_DIR = join(repo, "src/data/capability-ratings");
export const configPath = (slug: string) => join(CONFIG_DIR, `${slug}.config.json`);
export const notesPath = (slug: string) => join(CONFIG_DIR, `${slug}.onam-notes.json`);

/** Hosts shared by many owners: an entry on one of them must name the owner and the repository. */
const SHARED_HOSTS = ["github.com", "gitlab.com", "bitbucket.org"];
const HOST = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/;

/** Problems in one allow-list entry: a named host, or a host plus path prefix. */
export function hostEntryProblems(entry: string): string[] {
  const [host, ...path] = entry.split("/");
  const out: string[] = [];
  if (
    entry !== entry.trim() ||
    /[*?:#\s]/.test(entry) ||
    entry.startsWith(".") ||
    entry.endsWith("/")
  )
    out.push(
      `"${entry}" is not a named host or host plus path (no wildcard, scheme, leading dot or trailing slash)`,
    );
  else if (!HOST.test(host) || host.startsWith("www."))
    out.push(`"${entry}": "${host}" is not a named host (write it without www.)`);
  if (SHARED_HOSTS.includes(host) && path.filter(Boolean).length < 2)
    out.push(`"${entry}": on ${host} an entry must name the owner and the repository`);
  return out;
}

/** Problems in a matrix config; an empty list means it can be built. */
export function configProblems(cfg: MatrixConfig, slug?: string): string[] {
  const out: string[] = [];
  if (!cfg || typeof cfg !== "object") return ["config is not an object"];
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(cfg.slug ?? ""))
    out.push(`slug "${cfg.slug}" is not lower-case words joined by "-"`);
  if (slug !== undefined && cfg.slug !== slug)
    out.push(`slug "${cfg.slug}" does not match the file name "${slug}"`);
  if (!cfg.title?.trim()) out.push("title is empty");
  const keys = (cfg.vendors ?? []).map((v) => v.key);
  if (keys[0] !== ONAM_KEY) out.push(`the first vendor must be "${ONAM_KEY}"`);
  if (keys.length < 2) out.push("at least one competitor is needed");
  if (new Set(keys).size !== keys.length) out.push("vendor keys repeat");
  for (const v of cfg.vendors ?? [])
    if (!/^[a-z0-9]+$/.test(v.key) || !v.name?.trim() || !v.product?.trim())
      out.push(
        `vendor "${v.key}": key must be lower-case letters or digits, with a name and a product`,
      );
  for (const c of competitorsOf(cfg)) {
    const hosts = cfg.source_hosts?.[c.key];
    if (!hosts?.length) out.push(`source_hosts: no hosts for ${c.key}`);
    for (const h of hosts ?? [])
      for (const p of hostEntryProblems(h)) out.push(`source_hosts ${c.key}: ${p}`);
  }
  for (const k of Object.keys(cfg.source_hosts ?? {}))
    if (!keys.includes(k) || k === ONAM_KEY)
      out.push(`source_hosts: "${k}" is not a competitor in this config`);
  for (const h of cfg.cloud_provider_hosts ?? [])
    for (const p of hostEntryProblems(h)) out.push(`cloud_provider_hosts: ${p}`);
  if (!Array.isArray(cfg.cloud_provider_hosts))
    out.push("cloud_provider_hosts must be a list (it may be empty)");
  if (!cfg.label_overrides || typeof cfg.label_overrides !== "object")
    out.push("label_overrides must be an object (it may be empty)");
  if (!Array.isArray(cfg.onam_defined_rows))
    out.push("onam_defined_rows must be a list (it may be empty)");
  for (const line of METHOD_CORE)
    if (!cfg.method?.includes(line))
      out.push(`method is missing the shared line: ${line.slice(0, 60)}...`);
  return out;
}

export function loadConfig(slug: string): MatrixConfig {
  const p = configPath(slug);
  if (!existsSync(p)) throw new Error(`no matrix config for "${slug}" (${p})`);
  const cfg = readJson<MatrixConfig>(p);
  const problems = configProblems(cfg, slug);
  if (problems.length)
    throw new Error(`matrix config ${slug} refused:\n  ${problems.join("\n  ")}`);
  return cfg;
}

/** Split a source field that holds several URLs joined with ";". */
export const splitSources = (source: string | undefined) =>
  (source ?? "")
    .split(/\s*;\s*/)
    .map((u) => u.trim())
    .filter(Boolean);

/**
 * True when a verified competitor source lives on that vendor's own named hosts or a cloud
 * provider's official named hosts in the matrix config (claims audit, 29 Dec 2026). The host
 * must match an entry exactly ("www." ignored); a path prefix must match whole path segments.
 * Any other host is refused, so a third-party page can never back a rating.
 */
export function sourceAllowed(cfg: MatrixConfig, vendor: CompetitorKey, url: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return false;
  const host = u.hostname.toLowerCase().replace(/^www\./, "");
  const path = u.pathname.toLowerCase().replace(/\/+$/, "");
  return [...(cfg.source_hosts[vendor] ?? []), ...cfg.cloud_provider_hosts].some((entry) => {
    const [h, ...rest] = entry.toLowerCase().split("/");
    if (host !== h) return false;
    if (!rest.length) return true;
    const prefix = `/${rest.join("/")}`;
    return path === prefix || path.startsWith(`${prefix}/`);
  });
}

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

type RawRow = {
  rating: string;
  evidence?: string;
  source?: string;
  verified?: boolean;
  read_on?: string;
};
type RawVendor = { vendor: string; rated_on: string; ratings: Record<string, RawRow> };
export type SmeVerdicts = Record<string, { rating: string; public_note?: string }>;
export type Rereads = Partial<Record<CompetitorKey, Record<string, RawRow>>>;
export type OnamNotes = Record<
  string,
  {
    public_note: string;
    public_link: string | null;
    pt_key: string | null;
    replaces_expert_note?: boolean;
  }
>;

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/* ------------------------------------- build ------------------------------------- */

export type BuildInput = {
  config: MatrixConfig;
  areas: Area[];
  raw: Record<VendorKey, RawVendor>;
  notes: OnamNotes;
  sme?: SmeVerdicts;
  rereads?: Rereads;
  scoredOn: string;
  smeReviewedOn?: string;
  provenance?: MatrixData["provenance"];
};

export function buildMatrix(input: BuildInput): { data: MatrixData; warnings: string[] } {
  const { config, areas, raw, notes, sme = {}, rereads = {}, scoredOn } = input;
  const warnings: string[] = [];
  const problems: string[] = configProblems(config).map((p) => `config: ${p}`);
  if (problems.length) throw new Error(`capability data refused:\n  ${problems.join("\n  ")}`);
  const COMPETITORS = competitorsOf(config);
  for (const v of config.vendors) if (!raw[v.key]) problems.push(`no ratings file for ${v.key}`);
  if (problems.length) throw new Error(`capability data refused:\n  ${problems.join("\n  ")}`);
  const allIds = new Set(areas.flatMap((a) => a.features.map((f) => f.id)));

  for (const id of Object.keys(sme))
    if (!allIds.has(id)) problems.push(`sme-verdicts: unknown row ${id}`);
  for (const [v, rows] of Object.entries(rereads)) {
    if (!COMPETITORS.some((c) => c.key === v)) {
      problems.push(`vendor-rereads: unknown vendor "${v}"`);
      continue;
    }
    for (const [id, r] of Object.entries(rows ?? {})) {
      if (!allIds.has(id)) problems.push(`vendor-rereads: ${v} unknown row ${id}`);
      if (r.verified === true && !/^https?:\/\//.test(r.source ?? ""))
        problems.push(`vendor-rereads: ${v} ${id} verified without an http(s) source`);
      if (r.read_on && !ISO.test(r.read_on))
        problems.push(`vendor-rereads: ${v} ${id} read_on not YYYY-MM-DD`);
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
      const o = raw[ONAM_KEY].ratings[f.id];
      if (!o) {
        problems.push(`r-onam.json: no rating for ${f.id}`);
        continue;
      }
      const verdict = sme[f.id];
      const rating = normaliseRating(verdict?.rating ?? o.rating);
      if (
        verdict &&
        normaliseRating(verdict.rating) !== normaliseRating(o.rating) &&
        !verdict.public_note
      )
        warnings.push(
          `${f.id}: expert changed the rating without a public note; the committed note is used`,
        );
      // An editorial fix to an expert note (Product Truth cautions) is committed with
      // replaces_expert_note; the expert's rating still stands.
      const note = notes[f.id]?.replaces_expert_note
        ? notes[f.id].public_note
        : (verdict?.public_note ?? notes[f.id]?.public_note ?? "");
      for (const p of publicTextProblems(note)) problems.push(`${f.id} Onam public note: ${p}`);
      if (rating === "unknown") problems.push(`${f.id}: Onam rows must be rated`);

      const vendors = {} as Record<CompetitorKey, VendorCell>;
      for (const c of COMPETITORS) {
        const re = rereads[c.key]?.[f.id];
        const base = raw[c.key].ratings[f.id];
        const src = re ?? base;
        if (src && src.verified === true && normaliseRating(src.rating) !== "unknown") {
          const urls = splitSources(src.source);
          if (!urls.length) problems.push(`${c.key} ${f.id}: verified without a source`);
          for (const u of urls)
            if (!sourceAllowed(config, c.key, u))
              problems.push(
                `${c.key} ${f.id}: source host is not the vendor's own or a cloud provider's official domain: ${u}`,
              );
        }
        vendors[c.key] = src
          ? vendorCell({
              rating: src.rating,
              verified: src.verified,
              source: src.source,
              read_on: re?.read_on ?? raw[c.key].rated_on,
            })
          : vendorCell({ rating: "unknown", read_on: raw[c.key].rated_on });
      }
      rows.push({
        id: f.id,
        area: a.id,
        capability: config.label_overrides[f.id] ?? f.name,
        scored: isResearched(vendors),
        onam_defined: config.onam_defined_rows.includes(f.id),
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

  const { areas: areaScores, totals, summary } = scoreRows(rows, areas, config.vendors);
  const scoredRows = rows.filter((r) => r.scored);
  const vendors: VendorScore[] = config.vendors.map((v) => {
    if (v.key === ONAM_KEY) {
      return {
        key: v.key,
        name: v.name,
        product: v.product,
        points: totals.onam,
        rows: summary.rows,
        percent: percentOf(totals.onam, summary.rows),
        rows_with_public_source: scoredRows.length,
        rated_on: raw[ONAM_KEY].rated_on,
        read_on_first: raw[ONAM_KEY].rated_on,
        read_on_last: input.smeReviewedOn ?? raw[ONAM_KEY].rated_on,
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
      rows_with_public_source: scoredRows.filter(
        (r) => r.vendors[v.key as CompetitorKey].status === "rated",
      ).length,
      rated_on: dates.at(-1)!,
      read_on_first: dates[0],
      read_on_last: dates.at(-1)!,
    };
  });

  const data: MatrixData = {
    matrix: config.slug,
    title: config.title,
    scored_on: scoredOn,
    licence: { name: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    publisher: "Onam Security",
    method: [...config.method],
    provenance: input.provenance ?? { inputs: [] },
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
  const COMPETITORS = competitorsOf(d);
  const areaName = new Map(d.areas.map((a) => [a.id, a.name]));
  const head = [
    "matrix",
    "row_id",
    "area_id",
    "area",
    "capability",
    "scored",
    "onam_defined",
    "vendor",
    "rating_shown",
    "points",
    "source_urls",
    "read_on",
    "public_note",
  ];
  const lines = [head.join(",")];
  for (const r of d.rows) {
    const onamDate = d.vendors.find((v) => v.key === ONAM_KEY)!.read_on_last;
    lines.push(
      [
        d.matrix,
        r.id,
        r.area,
        areaName.get(r.area),
        r.capability,
        r.scored,
        r.onam_defined,
        "Onam",
        r.onam.shown,
        r.onam.points,
        "",
        onamDate,
        r.onam.public_note,
      ]
        .map(csvCell)
        .join(","),
    );
    for (const c of COMPETITORS) {
      const cell = r.vendors[c.key];
      lines.push(
        [
          d.matrix,
          r.id,
          r.area,
          areaName.get(r.area),
          r.capability,
          r.scored,
          r.onam_defined,
          c.name,
          cell.shown,
          cell.points,
          cell.source_urls.join(" ; "),
          cell.read_on,
          "",
        ]
          .map(csvCell)
          .join(","),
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
    throw new Error(
      `${p}: not valid JSON (${(e as Error).message}). If it is still being written, re-run when it is complete.`,
    );
  }
}

function main() {
  const args = process.argv.slice(2);
  const opt = (name: string) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
  const dir = opt("--ratings") ?? process.env.CAP_RATINGS_DIR;
  const slug = opt("--matrix");
  if (!dir || !slug) {
    console.error(
      "usage: npx tsx scripts/build-capability-data.ts --matrix <slug> --ratings <dir> [--sme <file>] [--rereads <file>] [--scored-on YYYY-MM-DD]",
    );
    process.exit(1);
  }
  const config = loadConfig(slug);
  const smePath =
    opt("--sme") ??
    (existsSync(join(dir, "sme-verdicts.json")) ? join(dir, "sme-verdicts.json") : undefined);
  const rereadsPath =
    opt("--rereads") ??
    (existsSync(join(dir, "vendor-rereads.json")) ? join(dir, "vendor-rereads.json") : undefined);
  const scoredOn = opt("--scored-on") ?? new Date().toISOString().slice(0, 10);
  if (!ISO.test(scoredOn)) throw new Error("--scored-on must be YYYY-MM-DD");

  const featuresPath = join(dir, "features.yaml");
  const areas = parseFeatures(readFileSync(featuresPath, "utf8"));
  const raw = {} as Record<VendorKey, RawVendor>;
  const inputs: MatrixData["provenance"]["inputs"] = [
    { name: "Capability list", sha256: sha256(featuresPath) },
  ];
  for (const v of config.vendors) {
    const p = join(dir, `r-${v.key}.json`);
    raw[v.key] = readJson<RawVendor>(p);
    inputs.push({ name: `${v.name} ratings`, sha256: sha256(p) });
  }
  const notes = readJson<{ rows: OnamNotes }>(notesPath(slug)).rows;
  let sme: SmeVerdicts | undefined;
  let smeReviewedOn: string | undefined;
  if (smePath) {
    sme = readJson<SmeVerdicts>(smePath);
    smeReviewedOn = statSync(smePath).mtime.toISOString().slice(0, 10);
    inputs.push({
      name: "Re-check of Onam rows",
      sha256: sha256(smePath),
      rows: Object.keys(sme).length,
    });
  }
  let rereads: Rereads | undefined;
  if (rereadsPath) {
    rereads = readJson<Rereads>(rereadsPath);
    const n = Object.values(rereads).reduce((s, r) => s + Object.keys(r ?? {}).length, 0);
    inputs.push({ name: "Competitor re-read", sha256: sha256(rereadsPath), rows: n });
  }

  const { data, warnings } = buildMatrix({
    config,
    areas,
    raw,
    notes,
    sme,
    rereads,
    scoredOn,
    smeReviewedOn,
    provenance: { inputs },
  });
  for (const w of warnings) console.warn(`warning: ${w}`);

  const json = `${JSON.stringify(data, null, 2)}\n`;
  const outs = [
    [join(repo, "src/data/capability-ratings", `${slug}.json`), json],
    [join(repo, "public/data/capability-ratings", `${slug}.json`), json],
    [join(repo, "public/data/capability-ratings", `${slug}.csv`), toCsv(data)],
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
    console.log(
      `  ${v.name}: ${v.points} of ${v.rows} = ${v.percent}% (public source rows ${v.rows_with_public_source}; read ${v.read_on_first}..${v.read_on_last})`,
    );
  console.log(
    `  inputs: ${inputs.map((o) => (o.rows ? `${o.name} (${o.rows} rows)` : o.name)).join(", ")}`,
  );
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    main();
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
}
