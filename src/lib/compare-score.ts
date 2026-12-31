/**
 * The score block on a competitor page (/compare/onam-vs-*), computed from one published capability
 * matrix (src/data/capability-ratings/*.json). It returns only what the page shows, so the route sends
 * a small object to the browser and not the whole matrix. No score, count or date is typed here.
 */
import {
  type CompetitorKey,
  type MatrixData,
  type Rating,
  type VendorKey,
  listJoin,
  longDate,
  shortDate,
} from "./capability-ratings";
import { DISCLOSURE, listAreas, onamScore, scoredAreas, vendorScore } from "./capability-copy";

export type HeadToHead = {
  vendor: string;
  product: string;
  onam: { percent: number; points: number; rated: string };
  other: { percent: number; points: number; rowsWithSource: number; read: string };
  /** Points available: the same for both. */
  total: number;
  scoredOn: string;
  areas: { id: string; name: string; total: number; onam: number; other: number }[];
  /** Areas where the other vendor has more points than Onam. */
  otherLeads: string[];
  level: string[];
  onamLeads: string[];
  /** Every capability on which the other vendor is rated higher, with its public sources. */
  rowsOtherAhead: {
    id: string;
    area: string;
    capability: string;
    rating: Rating;
    shown: string;
    sources: string[];
    readOn: string;
    onamRating: Rating;
    onamShown: string;
    onamNote: string;
  }[];
};

const span = (first: string, last: string) =>
  first === last ? longDate(first) : `${longDate(first)} to ${longDate(last)}`;

export function headToHead(d: MatrixData, key: CompetitorKey): HeadToHead {
  const o = onamScore(d);
  const v = vendorScore(d, key);
  if (!v) throw new Error(`no published rating for vendor "${key}"`);
  const areas = scoredAreas(d).map((a) => ({
    id: a.id,
    name: a.name,
    total: a.rows,
    onam: a.points.onam,
    other: a.points[key],
  }));
  const areaName = new Map(areas.map((a) => [a.id, a.name]));
  return {
    vendor: v.name,
    product: v.product,
    onam: { percent: o.percent, points: o.points, rated: span(o.read_on_first, o.read_on_last) },
    other: {
      percent: v.percent,
      points: v.points,
      rowsWithSource: v.rows_with_public_source,
      read: span(v.read_on_first, v.read_on_last),
    },
    total: o.rows,
    scoredOn: longDate(d.scored_on),
    areas,
    otherLeads: areas.filter((a) => a.other > a.onam).map((a) => a.name),
    level: areas.filter((a) => a.other === a.onam).map((a) => a.name),
    onamLeads: areas.filter((a) => a.onam > a.other).map((a) => a.name),
    rowsOtherAhead: d.rows
      .filter((r) => r.scored && r.vendors[key].points > r.onam.points)
      .map((r) => ({
        id: r.id,
        area: areaName.get(r.area)!,
        capability: r.capability,
        rating: r.vendors[key].rating!,
        shown: r.vendors[key].shown,
        sources: r.vendors[key].source_urls,
        readOn: shortDate(r.vendors[key].read_on),
        onamRating: r.onam.rating,
        onamShown: r.onam.shown,
        onamNote: r.onam.public_note,
      })),
  };
}

/** Lower-case the first letter unless the word is an acronym ("AWS", "AI"). */
const mid = (names: string[]) =>
  listAreas(names.map((n) => n.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase())));

/** The areas in words: where the other vendor leads first, then level, then Onam. */
export function areasInWords(h: HeadToHead): string {
  return [
    h.otherLeads.length ? `${h.vendor} is ahead on ${mid(h.otherLeads)}.` : "",
    h.level.length ? `The two are level on ${mid(h.level)}.` : "",
    h.onamLeads.length ? `Onam is ahead on ${mid(h.onamLeads)}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** FAQ entry built from the ratings. */
export const threatDetectionFaq = (h: HeadToHead) => ({
  q: `How do Onam and ${h.vendor} compare on cloud threat detection?`,
  a: `On our published ratings, Onam scores ${h.onam.percent}% and ${h.vendor} ${h.other.percent}%. ${areasInWords(h)} Onam Security publishes these ratings and is one of the vendors rated. Scores calculated on ${h.scoredOn}.`,
});

/* ------------------------------- alternatives page ------------------------------- */

export type AlternativeScore = {
  key: VendorKey;
  name: string;
  product: string;
  percent: number;
  points: number;
  /** When the ratings were made ("rated ..." for Onam, "read ..." for the others). */
  dates: string;
  /** Area names, this vendor against the base vendor. */
  ahead: string[];
  level: string[];
  behind: string[];
};

export type Alternatives = {
  /** The vendor the page offers alternatives to. */
  base: Omit<AlternativeScore, "ahead" | "level" | "behind"> & {
    /** Areas where the base vendor has more points than every other vendor rated. */
    leadsAll: string[];
    /** Areas where the base vendor shares the highest score. */
    sharesTop: string[];
  };
  /** Highest published score first (ties keep column order). */
  items: AlternativeScore[];
  total: number;
  scoredOn: string;
};

/** Every other vendor in one published matrix, scored against `base`. */
export function alternativesTo(d: MatrixData, base: CompetitorKey): Alternatives {
  const areas = scoredAreas(d);
  const card = (key: VendorKey) => {
    const v = vendorScore(d, key);
    if (!v) throw new Error(`no published rating for vendor "${key}"`);
    return {
      key,
      name: v.name,
      product: v.product,
      percent: v.percent,
      points: v.points,
      dates: `${key === "onam" ? "rated" : "read"} ${span(v.read_on_first, v.read_on_last)}`,
    };
  };
  const others = d.summary.ranking.filter((k) => k !== base);
  const bestOther = (a: (typeof areas)[number]) => Math.max(...others.map((k) => a.points[k]));
  const named = (list: typeof areas) => list.map((a) => a.name);
  return {
    base: {
      ...card(base),
      leadsAll: named(areas.filter((a) => a.points[base] > bestOther(a))),
      sharesTop: named(areas.filter((a) => a.points[base] === bestOther(a))),
    },
    items: others.map((k) => ({
      ...card(k),
      ahead: named(areas.filter((a) => a.points[k] > a.points[base])),
      level: named(areas.filter((a) => a.points[k] === a.points[base])),
      behind: named(areas.filter((a) => a.points[k] < a.points[base])),
    })),
    total: onamScore(d).rows,
    scoredOn: longDate(d.scored_on),
  };
}

/** Where the base vendor leads everyone rated, then where it shares the top score. */
export function baseLeads({ base: b }: Alternatives): string {
  return [
    b.leadsAll.length
      ? `${b.name} has the highest score of every vendor rated on ${mid(b.leadsAll)}.`
      : "",
    b.sharesTop.length ? `It shares the highest score on ${mid(b.sharesTop)}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** FAQ entries built from the ratings. `h` is Onam against the base vendor. */
export function alternativesFaqs(a: Alternatives, h: HeadToHead): { q: string; a: string }[] {
  const b = a.base;
  return [
    {
      q: `What are the alternatives to ${b.name}?`,
      a: `The alternatives rated on this page are ${listJoin(a.items.map((v) => `${v.name} (${v.percent}%)`))}, against ${b.name} at ${b.percent}%. The percentages are our published scores for cloud threat detection and response only, not for any whole platform. ${DISCLOSURE} Scores calculated on ${a.scoredOn}.`,
    },
    {
      q: `Where does ${b.name} lead?`,
      a: `${baseLeads(a)} Against Onam alone: ${areasInWords(h)}`,
    },
  ];
}
