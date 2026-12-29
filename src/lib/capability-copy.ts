/**
 * Every sentence on /compare/capabilities that states a score, a count, a date or a vendor
 * comparison is built here from the published data (src/data/capability-ratings/*.json).
 * The pages, the FAQ JSON-LD and the llms files all call these functions, so re-running
 * scripts/build-capability-data.ts updates all of them together. No number is typed by hand.
 */
import {
  type AreaScore,
  type CompetitorKey,
  type MatrixData,
  type MatrixRow,
  type VendorKey,
  type VendorScore,
  listJoin,
  longDate,
  competitorsOf,
  pts,
  vendorNameIn,
} from "./capability-ratings";

export const DATA_PATH = "/data/capability-ratings/threat-detection";
export const PAGE_PATH = "/compare/capabilities/threat-detection";
export const HUB_PATH = "/compare/capabilities";

/** First letter, only when the word is not an acronym ("AWS", "AI" stay as they are). */
const LOWER_FIRST = /^[A-Z](?=[a-z])/;

const NUMBER_WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const word = (n: number) => NUMBER_WORDS[n] ?? String(n);

export const vendorScore = (d: MatrixData, k: VendorKey) => d.vendors.find((v) => v.key === k)!;
export const onamScore = (d: MatrixData) => vendorScore(d, "onam");
export const areaById = (d: MatrixData, id: string) => d.areas.find((a) => a.id === id)!;
export const scoredAreas = (d: MatrixData) => d.areas.filter((a) => a.rows > 0);

/** Competitors, highest score first (ties keep column order). */
export function competitorsRanked(d: MatrixData): VendorScore[] {
  return d.summary.ranking.filter((k) => k !== "onam").map((k) => vendorScore(d, k));
}

/** True when Onam has the highest score outright. */
export const onamFirst = (d: MatrixData) => {
  const o = onamScore(d).points;
  return competitorsRanked(d).every((v) => v.points < o);
};

/* ------------------------------------- dates ------------------------------------- */

export function competitorReadDates(d: MatrixData): { first: string; last: string } {
  const c = d.vendors.filter((v) => v.key !== "onam");
  return {
    first: c.map((v) => v.read_on_first).sort()[0],
    last: c.map((v) => v.read_on_last).sort().at(-1)!,
  };
}

export function datesSentence(d: MatrixData): string {
  const o = onamScore(d);
  const onam =
    o.read_on_last !== o.rated_on
      ? `Onam rated on ${longDate(o.rated_on)} and re-checked on ${longDate(o.read_on_last)}.`
      : `Onam rated on ${longDate(o.rated_on)}.`;
  const { first, last } = competitorReadDates(d);
  const comp =
    first === last
      ? `Competitors read from public sources on ${longDate(first)}.`
      : `Competitors read from public sources between ${longDate(first)} and ${longDate(last)}.`;
  return `${onam} ${comp} Scores calculated on ${longDate(d.scored_on)}.`;
}

/* ---------------------------------- leader summary ---------------------------------- */

export function scoresSentence(d: MatrixData): string {
  const o = onamScore(d);
  const others = competitorsRanked(d);
  const list = listJoin(others.map((v, i) => (i === 0 ? `${v.name} scores ${v.percent}%` : `${v.name} ${v.percent}%`)));
  const lead = onamFirst(d)
    ? `Across ${d.summary.rows} rated threat detection and response capabilities in ${d.summary.areas} areas, Onam has the highest overall score: ${o.percent}%.`
    : `Across ${d.summary.rows} rated threat detection and response capabilities in ${d.summary.areas} areas, Onam scores ${o.percent}%.`;
  return `${lead} ${list}.`;
}

/** Area names may contain "and": separate them with semicolons when they do. */
export function listAreas(items: string[]): string {
  if (items.length <= 1 || !items.some((i) => / and /.test(i))) return listJoin(items);
  return `${items.slice(0, -1).join("; ")}; and ${items.at(-1)}`;
}

export function behindSentence(d: MatrixData): string {
  const behind = d.summary.behind_areas.map((id) => areaById(d, id).name.replace(LOWER_FIRST, (c) => c.toLowerCase()));
  if (behind.length === 0) return "No other vendor leads Onam in any area.";
  if (behind.length === 1) return `The one area where another vendor leads is ${behind[0]}.`;
  return `Others lead in ${word(behind.length)} areas: ${listAreas(behind)}.`;
}

export function areasSentence(d: MatrixData): string {
  const s = d.summary;
  return `Onam is top or tied in ${s.top_or_tied} of the ${s.areas} areas and leads outright in ${s.leads}. ${behindSentence(d)}`;
}

export function unscoredRows(d: MatrixData): MatrixRow[] {
  return d.rows.filter((r) => !r.scored);
}

export function unscoredSentence(d: MatrixData): string | null {
  const u = unscoredRows(d);
  if (!u.length) return null;
  const names = listJoin(u.map((r) => r.capability.replace(LOWER_FIRST, (c) => c.toLowerCase())));
  return u.length === 1
    ? `One more capability (${names}) is shown in the table but not scored, because no competitor has a verified rating on it yet.`
    : `${word(u.length).replace(/^./, (c) => c.toUpperCase())} more capabilities (${names}) are shown in the table but not scored, because no competitor has a verified rating on them yet.`;
}

/** Product Truth: approved read-only wording (product.yaml, settled 27 Sep 2026) and limits.yaml cdr_no_automated_containment. */
export const RESPONSE_SENTENCE =
  "Onam takes no automated containment action in your cloud: it does not quarantine roles, revoke sessions or block IP addresses. Posture scanning connects through read-only cloud roles; agentless workload scanning runs inside your account. Threats come with fix steps and a guided playbook, and Onam Agentic SOC carries out the fix itself, only after you approve that exact change; blocking goes through your own tools.";

/**
 * Lead line (owner, 29 Dec 2026). Product Truth: Onam Security gives the fix to run with your own
 * tools or AI; Onam Agentic SOC "carries out the fix itself, only after the customer approves that
 * exact change" (product.yaml, cleared 12 Dec 2026; wording "live, runs only with your approval").
 * No automated or emergency containment and no auto-run are claimed.
 */
export const FIX_LEAD =
  "Onam finds cloud threats and fixes them: Onam Security gives you the exact fix to run with your own tools or AI, and Onam Agentic SOC carries out the fix itself, only after you approve that exact change.";

/** Plain disclosure, shown near the top of every ratings page. */
export const DISCLOSURE =
  "Onam Security publishes these ratings and is one of the vendors rated.";

export const SOURCES_SENTENCE =
  "Competitor ratings come only from each vendor's own public documentation or the cloud provider's official pages, with the link and the date we read it. A capability we could not find in public sources scores zero and is shown as \"not found in public sources\". It is never shown as \"not supported\".";

export function leaderSummary(d: MatrixData): string[] {
  return [
    FIX_LEAD,
    scoresSentence(d),
    areasSentence(d),
    ...(unscoredSentence(d) ? [unscoredSentence(d)!] : []),
    SOURCES_SENTENCE,
    datesSentence(d),
  ];
}

/* --------------------------------- where others lead --------------------------------- */

/** Competitors with a rated "full" on a row. */
export function fullOn(d: MatrixData, rowId: string): CompetitorKey[] {
  const r = d.rows.find((x) => x.id === rowId);
  if (!r) return [];
  return competitorsOf(d).filter((c) => r.vendors[c.key].status === "rated" && r.vendors[c.key].rating === "full").map(
    (c) => c.key,
  );
}

const names = (d: MatrixData, ks: VendorKey[]) => listJoin(ks.map((k) => vendorNameIn(d, k)));

/** Competitors scoring higher than Onam on one row. */
export function aheadOn(d: MatrixData, r: MatrixRow): CompetitorKey[] {
  return competitorsOf(d).filter((c) => r.vendors[c.key].points > r.onam.points).map((c) => c.key);
}

/** Area-level framing for areas where others lead. Only vendor names are filled from data. */
export function areaFraming(d: MatrixData, a: AreaScore): string | null {
  if (a.id === "K") {
    const contain = fullOn(d, "K3");
    const who = contain.length ? `${names(d, contain)} can contain a threat inside your cloud (isolate a host, revoke a session, disable a key)` : "Some vendors can contain a threat inside your cloud";
    return `${who}. ${RESPONSE_SENTENCE}`;
  }
  if (a.id === "D") {
    const sensor = fullOn(d, "D1");
    return `${sensor.length ? `${names(d, sensor)} document runtime sensors on hosts and containers.` : ""} Onam's own runtime sensor is new; the rows below say what is proven today.`.trim();
  }
  return null;
}

export type LeadItem = { id: string; area: string; capability: string; ahead: string; onam: string; onamNote: string };

export function rowsWhereOthersAhead(d: MatrixData, areaId?: string): LeadItem[] {
  return d.rows
    .filter((r) => r.scored && (areaId ? r.area === areaId : true))
    .map((r) => ({ r, ahead: aheadOn(d, r) }))
    .filter((x) => x.ahead.length > 0)
    .map(({ r, ahead }) => ({
      id: r.id,
      area: r.area,
      capability: r.capability,
      ahead: ahead.length === competitorsOf(d).length ? `All ${word(ahead.length)} competitors` : names(d, ahead),
      onam: r.onam.shown,
      onamNote: r.onam.public_note,
    }));
}

export function bestLine(d: MatrixData, a: AreaScore): string {
  return `${names(d, a.best_other.vendors)} ${a.best_other.vendors.length > 1 ? "each score" : "scores"} ${pts(a.best_other.points)} of ${a.rows}; Onam scores ${pts(a.points.onam)}.`;
}

/* ---------------------------------------- FAQ ---------------------------------------- */

export function wizVsCortex(d: MatrixData): string {
  const w = vendorScore(d, "wiz");
  const c = vendorScore(d, "cortex");
  const areas = scoredAreas(d);
  const wizAhead = areas.filter((a) => a.points.wiz > a.points.cortex).map((a) => a.name.replace(LOWER_FIRST, (c) => c.toLowerCase()));
  const cortexAhead = areas.filter((a) => a.points.cortex > a.points.wiz).map((a) => a.name.replace(LOWER_FIRST, (c) => c.toLowerCase()));
  const level = areas.filter((a) => a.points.cortex === a.points.wiz).map((a) => a.name.replace(LOWER_FIRST, (c) => c.toLowerCase()));
  const parts = [`On these ratings, Wiz scores ${w.percent}% and Cortex Cloud ${c.percent}%.`];
  if (wizAhead.length) parts.push(`Wiz is ahead on ${listAreas(wizAhead)}.`);
  if (cortexAhead.length) parts.push(`Cortex Cloud is ahead on ${listAreas(cortexAhead)}.`);
  if (level.length) parts.push(`They are level on ${listAreas(level)}.`);
  const o = onamScore(d);
  if (o.points > w.points && o.points > c.points) parts.push(`Onam, at ${o.percent}%, is ahead of both overall.`);
  return parts.join(" ");
}

export function importsAnswer(d: MatrixData): string {
  const rows: [string, string][] = [
    ["C1", "GuardDuty findings"],
    ["C3", "Defender for Cloud alerts"],
    ["C4", "Google Security Command Center findings"],
  ];
  const parts = rows.map(([id, label]) => {
    const r = d.rows.find((x) => x.id === id);
    if (!r) return "";
    const who: string[] = [];
    if (r.onam.rating === "full") who.push("Onam");
    const comp = fullOn(d, id).map((k) => vendorNameIn(d, k));
    who.push(...comp);
    const partial = r.onam.rating === "partial" ? " Onam rates partial." : "";
    return who.length
      ? `${label}: ${listJoin(who)} ${who.length > 1 ? "import" : "imports"} them, rated full.${partial}`
      : `${label}: no vendor is rated full.${partial}`;
  });
  const c4 = d.rows.find((x) => x.id === "C4");
  const tail = c4 && c4.onam.rating !== "full" ? ` For Onam: ${c4.onam.public_note}` : "";
  return `${parts.filter(Boolean).join(" ")}${tail} Each competitor rating links its public source in the table.`;
}

export function faqs(d: MatrixData): { q: string; a: string }[] {
  const o = onamScore(d);
  const others = competitorsRanked(d);
  const othersList = listJoin(others.map((v) => `${v.name} (${v.percent}%)`));
  const top = onamFirst(d)
    ? `On these ratings, Onam scores ${o.percent}% across ${d.summary.rows} scored capabilities, ahead of ${othersList}.`
    : `On these ratings, Onam scores ${o.percent}% across ${d.summary.rows} scored capabilities; ${othersList}.`;
  const k3 = d.rows.find((r) => r.id === "K3");
  return [
    {
      q: "Which is the most capable cloud threat detection platform?",
      a: `${FIX_LEAD} ${top} ${areasSentence(d)} Scores calculated on ${longDate(d.scored_on)}.`,
    },
    { q: "How does Wiz Defend compare with Cortex Cloud for threat detection?", a: wizVsCortex(d) },
    {
      q: "Which tools import GuardDuty, Defender for Cloud and Security Command Center alerts?",
      a: importsAnswer(d),
    },
    {
      q: "Does Onam do automated containment?",
      a:
        k3 && k3.onam.rating !== "full"
          ? `No. ${RESPONSE_SENTENCE}`
          : "Yes. See the response rows in the table.",
    },
    {
      q: "What are the alternatives to Wiz for cloud threat detection?",
      a: `Rated here: ${listJoin(
        [o, ...others].filter((v) => v.key !== "wiz").map((v) => `${v.name} (${v.percent}%)`),
      )}, against Wiz at ${vendorScore(d, "wiz").percent}%. Our Wiz alternatives guide covers more vendors, each in its own published words.`,
    },
    {
      q: "How were the ratings made, and how often are they updated?",
      a: `Full scores 1 point and partial 0.5. Competitors are rated only from public sources, each with a link and a read date; a capability not found in public sources scores zero. Onam is rated from the running product. A capability no competitor has a verified rating on is shown but not scored. We re-read every quarter and on any correction. ${datesSentence(d)}`,
    },
    {
      q: "Can I use the data?",
      a: `Yes. The ratings are published as JSON and CSV under the ${d.licence.name} licence. Credit Onam Security and link to this page.`,
    },
  ];
}

/* ------------------------------------- llms files ------------------------------------- */

/**
 * llms.txt lines. Kept free of row counts (the copy rule covers llms.txt; the owner exception
 * of 28 Dec is for the comparison pages and their data file only): percentages, areas and dates.
 */
export function llmsBlock(d: MatrixData, site: string): string {
  const o = onamScore(d);
  const s = d.summary;
  const others = listJoin(competitorsRanked(d).map((v) => `${v.name} ${v.percent}%`));
  return [
    `- [Cloud threat detection capability ratings](${site}${PAGE_PATH}): Onam, Wiz, Cortex Cloud, Orca Security, CrowdStrike and Microsoft Defender for Cloud rated capability by capability, every competitor rating with its public source and read date. ${DISCLOSURE} ${FIX_LEAD} Onam ${o.percent}%; ${others}. Onam is top or tied in ${s.top_or_tied} of ${s.areas} areas and leads outright in ${s.leads}; ${behindSentence(d).replace(/\.$/, "").replace(LOWER_FIRST, (c) => c.toLowerCase())}. Scores calculated ${longDate(d.scored_on)}.`,
    `- [Capability ratings hub and method](${site}${HUB_PATH})`,
    `- Data (JSON, ${d.licence.name}): ${site}${DATA_PATH}.json`,
    `- Data (CSV, ${d.licence.name}): ${site}${DATA_PATH}.csv`,
  ].join("\n");
}

/** llms-full.txt section: summary, area table and method, as plain text. */
export function llmsFullSection(d: MatrixData, site: string): string {
  const areaLines = scoredAreas(d).map((a) => {
    const result = a.result === "lead" ? "Onam leads" : a.result === "tie" ? "tied" : "others lead";
    return `- ${a.name}: Onam ${pts(a.points.onam)} of ${a.rows}; best other ${pts(a.best_other.points)} (${names(d, a.best_other.vendors)}); ${result}.`;
  });
  const o = onamScore(d);
  const others = listJoin(competitorsRanked(d).map((v) => `${v.name} ${v.percent}%`));
  return `## Cloud threat detection and response: capability ratings
URL: ${site}${PAGE_PATH}

${DISCLOSURE}

${FIX_LEAD} Onam scores ${o.percent}%; ${others}. ${areasSentence(d)}

${SOURCES_SENTENCE} ${unscoredSentence(d) ?? ""}

${datesSentence(d)}

Area by area (points out of the area's scored capabilities):
${areaLines.join("\n")}

How we rated:
${d.method.map((m) => `- ${m}`).join("\n")}

Data: ${site}${DATA_PATH}.json and ${site}${DATA_PATH}.csv (${d.licence.name}).`;
}
