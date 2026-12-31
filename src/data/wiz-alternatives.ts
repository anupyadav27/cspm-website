/**
 * /compare/wiz-alternatives (competitor pages plan, 30 Dec 2026, item B2).
 *
 * The rules of src/data/compare.ts apply here too:
 * - a competitor is described only by its own quotes (vendor-quotes.json) and our published ratings;
 * - `fit` speaks about the reader's situation. Where it repeats something about a product, that is
 *   what the vendor's quoted page says, and the line says so;
 * - no score, count or date is typed: src/lib/compare-score.ts computes them from the published
 *   matrix. A held matrix (identity, AI security) has no published data file, so it cannot appear.
 */
import { FIX_LEAD, PAGE_PATH, RESPONSE_SENTENCE } from "@/lib/capability-copy";
import { longDate } from "@/lib/capability-ratings";
import { publishedQuotes, type VendorQuotes } from "./compare";
import { ownership } from "./vendor-quotes.json";

export const WIZ_ALTERNATIVES_META = {
  path: "/compare/wiz-alternatives",
  title: "Wiz alternatives scored on cloud threat detection | Onam",
  description:
    "Wiz alternatives: Onam, Cortex Cloud, Orca, CrowdStrike and Defender for Cloud in their own words, when each fits, and sourced threat detection scores.",
};

export type Alternative = {
  /** Vendor key in the published ratings. */
  key: string;
  /** Product name used as the heading. */
  heading: string;
  fit: string;
  quotes?: VendorQuotes[];
  /** Onam only: our own published sentence and the page it is on. */
  own?: { text: string; to: string; label: string };
  /** Our head-to-head page, where one exists. */
  compareSlug?: string;
  compareLabel?: string;
};

export const ALTERNATIVES: Alternative[] = [
  {
    key: "onam",
    heading: "Onam",
    fit: "You run Oracle Cloud, Alibaba Cloud or IBM Cloud next to AWS, Azure or Google Cloud, or you want fixes carried out only after you approve that exact change. If inline runtime blocking is your first filter, Onam does not fit today.",
    own: { text: FIX_LEAD, to: PAGE_PATH, label: "Onam threat detection ratings page" },
    compareSlug: "onam-vs-wiz",
    compareLabel: "Onam vs Wiz",
  },
  {
    key: "cortex",
    heading: "Cortex Cloud (Palo Alto Networks)",
    fit: "You already run Palo Alto Networks products, or you want application security, posture management and runtime defense in one platform, which is how its own page describes Cortex Cloud.",
    quotes: publishedQuotes("cortex", "Palo Alto Networks: Cortex Cloud"),
    compareSlug: "onam-vs-cortex-cloud",
    compareLabel: "Onam vs Cortex Cloud",
  },
  {
    key: "orca",
    heading: "Orca Security",
    fit: "You want agentless scanning across every workload, with eBPF-based runtime visibility and protection available, as its own pages describe.",
    // One Orca quote is left out: its "24×7 ... cloud provider" wording trips the copy-rule check,
    // which cannot tell a verbatim quote from our own count. The other quote from the same page stays.
    quotes: publishedQuotes("orca", "Orca Security").map((g) => ({
      ...g,
      quotes: g.quotes.filter((q) => !q.includes("24×7")),
    })),
    compareSlug: "onam-vs-orca",
    compareLabel: "Onam vs Orca",
  },
  {
    key: "crowdstrike",
    heading: "CrowdStrike Falcon Cloud Security",
    fit: "You already run CrowdStrike Falcon, or you want agentless posture management and real-time CDR from the same vendor, as its own page describes.",
    quotes: publishedQuotes("crowdstrike", "CrowdStrike Falcon Cloud Security"),
  },
  {
    key: "defender",
    heading: "Microsoft Defender for Cloud",
    fit: "Most of your cloud is Azure, or your team already works in the Microsoft Defender portal, where its own page says detection and response is integrated.",
    quotes: publishedQuotes("defender", "Microsoft Defender for Cloud"),
    compareSlug: "onam-vs-defender",
    compareLabel: "Onam vs Defender for Cloud",
  },
];

export const WIZ_QUOTES = publishedQuotes("wiz", "Wiz");

const OWNED = ownership.wiz.statements.find((s) => s.url === "https://www.wiz.io/about");
if (!OWNED) throw new Error("vendor-quotes.json has no Wiz ownership statement from wiz.io/about");

export type SourcedFaq = {
  q: string;
  a: string;
  sources?: { label: string; url: string; readOn: string }[];
};

export const OWNERSHIP_FAQ: SourcedFaq = {
  q: "Is Wiz part of Google Cloud?",
  a: `Yes. Its own About page says: \u201c${OWNED.text}\u201d.`,
  sources: [{ label: OWNED.source, url: OWNED.url, readOn: longDate(OWNED.read_on) }],
};

/** Product Truth: runtime_sensor (not live) and limits cdr_no_automated_containment. */
export const HONEST_LIMIT = `The honest gap: our own runtime sensor is not live. ${RESPONSE_SENTENCE} If inline runtime blocking or automated containment is your first filter, that filter does not select Onam today.`;
