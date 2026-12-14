/**
 * Copy rule (owner, 13 Dec 2026; build check approved 14 Dec 2026, decision 7):
 * the site states no counts of what the product covers. No "N rules", "N frameworks",
 * "N clouds", "N SaaS platforms", "N engines", "N languages", "N agents" and so on, and
 * none of the cleared numbers from marketing/facts/product.yaml, anywhere a reader or a
 * crawler can see them: titles, H1s, meta, FAQ, JSON-LD, image alt, body.
 *
 * This module is the matcher only. scripts/copy-rule-check.mjs renders the built site and
 * feeds every visible field through it; scripts/test-copy-rule.ts proves what it catches
 * and what it lets through.
 *
 * Kept on purpose (not counts of the product): prices, dates, durations, versions,
 * standard names (ISO 27001, NIST 800-53, SOC 2, OWASP Top 10), step numbers, sample
 * figures inside a mockup marked data-copy-rule="sample", and legal text such as the
 * /trust sub-processor list (route-level allowlist in copy-rule-check.mjs).
 */

/** Nouns whose count is a product-coverage figure. Singular and plural both match. */
export const COUNT_NOUNS = [
  "rules?", "rule definitions?", "frameworks?", "saas", "saas platforms?", "saas apps?",
  "services?", "engines?", "languages?", "ecosystems?", "detectors?", "checks?", "controls?",
  "clouds", "cloud providers?", "cloud services?", "cloud platforms?", "providers?", "platforms?", "benchmarks?", "agents?",
  "modules?", "capabilit(?:y|ies)", "features?", "endpoints?", "technolog(?:y|ies)",
  "pillars?", "layers?", "integrations?", "connectors?", "resource types?", "policies",
  "polic(?:y)", "categories", "domains?", "standards?", "mappings?", "regulations?",
  "detections?", "signatures?", "payloads?", "test payloads?", "templates?", "playbooks?", "scanners?", "analy[sz]ers?",
];

const NUMBER_WORDS = [
  "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
  "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety", "hundreds?", "thousands?",
  "dozens?", "tens of thousands",
];

// A number token: digits with optional thousands separators and a trailing "+", or a
// number word. It must stand alone: not glued to a letter, a hyphenated code (800-53),
// a version (v4.0) or a decimal.
const NUM = `(?:(?<![\\w.\\-/$€£₹])\\d{1,3}(?:,\\d{3})+\\+?(?![\\w.,]\\d)|(?<![\\w.\\-/$€£₹])(?!0+\\b|1\\b|(?:19|20)\\d\\d\\b)\\d+\\+?(?![\\w.\\-]?\\d)|\\b(?:${NUMBER_WORDS.join("|")})\\b)`;
// Up to three words between the number and the noun, none of them crossing punctuation.
const GAP = `(?:[\\s\\-]+(?:of\\s+)?[A-Za-z][\\w&'/]*){0,3}?`;
const NOUN = `[\\s\\-]+(?:${COUNT_NOUNS.join("|")})\\b`;

export const COUNT_RE = new RegExp(`${NUM}(?:\\s+(?:more|other|different|distinct|separate))?${GAP}${NOUN}`, "gi");

/**
 * Phrases that look like a count but are not one. Checked against the matched text and a
 * little context around it. Each entry says why it is allowed.
 */
export const ALLOWED_PHRASES = [
  // Standard and framework NAMES, not counts: ISO 27001 controls, NIST 800-53 controls,
  // SOC 2 controls, OWASP Top 10 risks, CIS Controls v8, PCI DSS 4.0, Level 1/2 benchmarks.
  /\bISO(?:\/IEC)?\s+\d{4,5}/i,
  /\bSOC\s*[12]\b/i,
  /\bTop\s+10\b/i,
  /\bLevel\s+[12]\b/i,
  /\bTier\s+[1-4]\b/i,
  /\bPhase\s+\d\b/i,
  /\b(?:Step|Stage|Part|Chapter|Section|Article|Annex|Requirement|Req\.?)\s+\d+/i,
  /\bHIPAA\s+164\b/i,
  /\bRev\.?\s+\d/i,
  /\b(?:Core|Version|line)\s+\d/i,
  // Checklist item numbers in a how-to ("[ ] 11 Custom password policy").
  /\[[ x]\]\s*\d+/i,
  /\bWeb\s*3\b/i,
  /\bOffice\s+365\b|\bMicrosoft\s+365\b|\bM365\b|\bDynamics\s+365\b/i,
  /\bS3\b|\bEC2\b|\bRoute\s*53\b|\bLayer\s+[2-7]\b|\bL[3-7]\b/i,
  /\bGDPR\s+Article\b/i,
  // HTTP status codes and port numbers in examples ("403 on a specific service", ":11434").
  /\b(?:40[0-9]|50[0-9])\s+(?:on|from|upstream|error|for)\b/i,
  /\b\d{4,5}\s+check\b/i,
  // Plan units are the price, not coverage ("up to 25 units of cloud security").
  /\d+\s+units?\b/i,
  /\b(?:IPv4|IPv6|TLS\s*1\.[23]|HTTP\/[23])\b/i,
];

/** Format a number the way it can appear in copy: 13023 -> ["13023", "13,023"]. */
function spellings(n) {
  const plain = String(n);
  const grouped = Number(n).toLocaleString("en-US");
  return [...new Set([plain, grouped])];
}

/**
 * The cleared counts from product-facts.ts that are distinctive enough to ban on their own,
 * without a noun beside them (100 or more: "13,023", "679", "144"). Small values such as
 * 7 or 30 are only caught next to a count noun, because "30 days" and "7 steps" are fine.
 */
export function factNumbers(productFactsSource) {
  const out = new Set();
  for (const m of productFactsSource.matchAll(/(?:=|:)\s*(\d{3,6})\b/g)) {
    const n = Number(m[1]);
    if (n >= 100 && !(n >= 1990 && n <= 2100)) out.add(n);
  }
  return [...out];
}

function factRegex(nums) {
  if (!nums.length) return null;
  const alts = nums.flatMap(spellings).sort((a, b) => b.length - a.length).map((s) => s.replace(/,/g, ","));
  // Standalone only: not part of a longer number, a price, a version, a code, a port or a date.
  return new RegExp(`(?<![\\w.,\\-/:$€£₹#])(?:${alts.join("|")})\\+?(?![\\w%]|[.,:\\-/]\\d)`, "g");
}

/**
 * Find count statements in one piece of text.
 * @param {string} text
 * @param {{ facts?: number[], allow?: RegExp[] }} [opts]
 * @returns {{ match: string, index: number, kind: "count" | "fact", context: string }[]}
 */
export function findCounts(text, opts = {}) {
  const hits = [];
  const allow = [...ALLOWED_PHRASES, ...(opts.allow ?? [])];
  const ctx = (i, len) => text.slice(Math.max(0, i - 40), i + len + 40).replace(/\s+/g, " ").trim();
  // An allowlist phrase only clears a hit when it covers the hit's own number: "SOC 2 controls"
  // passes, but "SOC 2 plus 144 frameworks" still fails on the 144.
  const allowed = (i, len) => {
    const from = Math.max(0, i - 40);
    const near = text.slice(from, i + len + 10);
    const at = i - from;
    return allow.some((re) => {
      for (const m of near.matchAll(new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g"))) {
        if (m.index <= at && at < m.index + m[0].length) return true;
      }
      return false;
    });
  };
  // When a candidate is cleared, scanning resumes right after its number, so a real count
  // inside the same window ("25 units cover seven clouds") is still found.
  const skip = (m) => {
    if (allowed(m.index, m[0].length)) return true;
    // A list or step marker ("2 Check conditions", "03 Map controls") is not a count,
    // unless the noun right after it is one of the core coverage nouns.
    // Durations, scores, money and sizes are not coverage counts ("9 min", "0 to 100 score").
    if (/\b(?:min|mins|minutes?|hours?|days?|weeks?|months?|years?|seconds?|million|billion|percent|score|hops?)\b/i.test(m[0])) return true;
    // Zero-padded numbers (01, 02) are always markers; a one- or two-digit number followed by
    // a capitalised word that is not itself the count noun ("2 Run posture rules",
    // "11 Password policy") is a step or checklist number.
    if (/^0\d\b/.test(m[0])) return true;
    // A capitalised singular noun after it ("2 Check every resource", "8 Platform validates")
    // is a step label too; a capitalised core plural ("7 Clouds", "6 Frameworks") is a count.
    const marker = /^(\d{1,2})\s+([A-Z][\w-]*)/.exec(m[0]);
    if (marker) {
      const word = marker[2].split("-")[0];
      const isNoun = new RegExp(`^(?:${COUNT_NOUNS.join("|")})$`, "i").test(word);
      const corePlural = /^(?:clouds|frameworks|engines|languages|agents|pillars|layers|rules|platforms|services|benchmarks|technologies|integrations|connectors)$/i.test(word);
      const acronym = /^[A-Z]{2,}$/.test(word) && !/^saas$/i.test(word);
      const twoDigit = marker[1].length === 2;
      if (!isNoun && !(twoDigit && acronym)) return true; // "2 Run posture rules", "11 Password policy"
      if (isNoun && !corePlural && !/^saas$/i.test(word)) return true; // "2 Check every resource"
    }
    return false;
  };
  const re = new RegExp(COUNT_RE.source, COUNT_RE.flags);
  for (let m; (m = re.exec(text)); ) {
    if (skip(m)) { re.lastIndex = m.index + (/^\S+/.exec(m[0])?.[0].length || 1); continue; }
    hits.push({ match: m[0].trim(), index: m.index, kind: "count", context: ctx(m.index, m[0].length) });
  }
  const fr = factRegex(opts.facts ?? []);
  if (fr) {
    for (const m of text.matchAll(fr)) {
      if (hits.some((h) => m.index >= h.index && m.index < h.index + h.match.length + 2)) continue;
      if (allowed(m.index, m[0].length)) continue;
      hits.push({ match: m[0], index: m.index, kind: "fact", context: ctx(m.index, m[0].length) });
    }
  }
  return hits;
}
