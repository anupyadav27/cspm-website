/**
 * The score block on a competitor page (/compare/onam-vs-*), computed from one published capability
 * matrix (src/data/capability-ratings/*.json). It returns only what the page shows, so the route sends
 * a small object to the browser and not the whole matrix. No score, count or date is typed here.
 */
import {
  type CompetitorKey,
  type MatrixData,
  type Rating,
  longDate,
  shortDate,
} from "./capability-ratings";
import { listAreas, onamScore, scoredAreas, vendorScore } from "./capability-copy";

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
