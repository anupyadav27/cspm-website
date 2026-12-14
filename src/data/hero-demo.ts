/**
 * The homepage hero demo card: "One finding, worked to done" (HERO-SPEC.md, round-2 hero re-tokened in Release 2
 * phase 3). One source for the timeline, every visible string and the lane status, so the card, the static end
 * frame and scripts/test-hero-demo.ts read the same data.
 *
 * Facts (marketing/facts): product.yaml ai_product_fix_step (fix after approval of that exact change, live);
 * limits.yaml soc_routing_to_owner, soc_jira_servicenow_tickets, soc_undo_applied_fix (live, owner 12 Dec 2026),
 * agentic_soc_early_access (changed: the product is live), ops_agents_available_today (Security agent).
 * Not claimed: false-positive flagging (soc_false_positive_flagging, not cleared) and "writes no code"
 * (security_fix_branch_pull_request, scheduled for Release 3).
 *
 * All resource names, the team and the change are sample data from a demo workspace, shown under the caption
 * "Illustration, sample data". No count of rules, frameworks, clouds or services appears in the card.
 */
import { AI_PRODUCT } from "@/data/ai-product";

/** Lane 2 and 3 status tag. Owner ruling 12 Dec 2026: Onam Agentic SOC is live (agentic_soc_early_access changed). */
export const LANE3_STATUS = "Live";

/** Seconds. One run, about 22 s, then the card holds the end frame (F17). */
export type FrameId =
  | "F0" | "F1" | "F2" | "F3" | "F4" | "F5" | "F6" | "F7" | "F8" | "F9"
  | "F10" | "F11" | "F12" | "F13" | "F14" | "F15" | "F16" | "F17";

export interface HeroFrame {
  id: FrameId;
  /** Start time in seconds from play. */
  at: number;
  lane: 0 | 1 | 2 | 3;
  /** What the frame adds, for the screen-reader story and the tests. */
  note: string;
}

export const HERO_SCRIPT: readonly HeroFrame[] = [
  { id: "F0", at: 0, lane: 0, note: "Poster: three lane headers, idle sources, waiting slots" },
  { id: "F1", at: 0.6, lane: 1, note: "Sources light one by one" },
  { id: "F2", at: 1.8, lane: 1, note: "Scan done, one attack path found" },
  { id: "F3", at: 2.2, lane: 1, note: "The attack path draws, hop by hop" },
  { id: "F4", at: 4.0, lane: 1, note: "Critical and ranked first" },
  { id: "F5", at: 5.0, lane: 1, note: "Handed to Onam Agentic SOC" },
  { id: "F6", at: 6.0, lane: 2, note: "Investigated, evidence attached" },
  { id: "F7", at: 7.2, lane: 2, note: "Owner found" },
  { id: "F8", at: 8.4, lane: 2, note: "Ticket raised with the fix steps" },
  { id: "F9", at: 9.6, lane: 2, note: "Ticket done" },
  { id: "F10", at: 10.6, lane: 2, note: "Fix prompt ready for the developer's own AI assistant" },
  { id: "F11", at: 12.0, lane: 3, note: "Proposed change, waiting for approval" },
  { id: "F12", at: 13.4, lane: 3, note: "Approve and Reject shown" },
  { id: "F13", at: 15.0, lane: 3, note: "Approved and recorded" },
  { id: "F14", at: 15.6, lane: 3, note: "Carrying out the change" },
  { id: "F15", at: 17.4, lane: 3, note: "Change carried out" },
  { id: "F16", at: 19.4, lane: 3, note: "Fix applied; lane 1 updated" },
  { id: "F17", at: 21.0, lane: 3, note: "End frame, held" },
] as const;

export const HERO_END = HERO_SCRIPT.length - 1;
export const HERO_RUN_SECONDS = HERO_SCRIPT[HERO_END].at;

/** Index of the frame showing at time t (seconds). */
export function frameAt(t: number): number {
  let i = 0;
  for (let k = 0; k < HERO_SCRIPT.length; k++) if (HERO_SCRIPT[k].at <= t) i = k;
  return i;
}

/** Visible strings. Sample data from a demo workspace. */
export const HERO_COPY = {
  tag: "Illustration, sample data",
  pause: "Pause demo",
  play: "Play demo",
  replay: "Replay demo",
  laneTitles: ["Find and rank", "Investigate and route", "Fix with your approval"] as const,
  tabs: ["Find", "Hand over", "Approve"] as const,
  products: ["Onam Security", AI_PRODUCT, AI_PRODUCT] as const,
  agent: "Security agent",
  chips: ["AWS account", "Microsoft 365 tenant", "GitHub repository"] as const,
  waiting: "Waiting for a finding",
  scanned: "Scanned. One attack path reaches customer data.",
  finding: "Attack path to customer data",
  critical: "Critical",
  closed: "Fixed",
  fixed: "Fixed",
  hops: [
    { label: "Internet-facing VM", id: "payments-web-vm", kind: "workload" },
    { label: "Role that can read storage", id: "payments-app-role", kind: "role" },
    { label: "Bucket holding customer records", id: "prod-payments-bucket", kind: "data" },
  ] as const,
  ranked: "Ranked first: on a path to customer data",
  handoff: `Sent to ${AI_PRODUCT}`,
  steps: [
    { title: "Investigated", line: "Confirmed: reachable from the internet", extra: "Evidence attached" },
    { title: "Owner found", line: "Payments platform team", extra: null },
    { title: "Jira ticket raised", line: "With the fix steps and a fix prompt", extra: null },
  ] as const,
  running: "Running",
  done: "Done",
  insetTitle: "Fix prompt ready",
  insetFor: "For the developer's own AI assistant",
  insetPrompt: "Remove public access from prod-payments-bucket and keep the app's reads working.",
  leadIn: `Or let ${AI_PRODUCT} carry out the same fix.`,
  proposed: "Proposed change",
  waitingApproval: "Waiting for approval",
  approvedTag: "Approved",
  change: "Remove public access from the bucket",
  diff: [
    ["-", "restrict_public_buckets = false"],
    ["+", "restrict_public_buckets = true"],
  ] as const,
  meta: ["Blast radius: 1 resource", "Approver: you"] as const,
  approve: "Approve",
  reject: "Reject",
  record: "Approved by you. Recorded.",
  applying: "Carrying out the change",
  applied: "Change carried out",
  focalLabel: "Approved fix",
  focalTitle: "Change carried out",
  /** limits.yaml soc_undo_applied_fix: "can undo a fix it has applied". */
  undo: "It can undo this fix if you need to.",
  phoneClosed: "Lane 1 updated: fix applied",
  /** Under the card. "Illustration, sample data" is the owner's mockup rule (copy rule, 13 Dec 2026). */
  caption: "Illustration, sample data from a demo workspace, not a customer result.",
  footnote: `${AI_PRODUCT} changes nothing until a person approves that exact change. Blocking stays with your own tools.`,
} as const;

/** The four-step story for screen readers (the animated scene is aria-hidden). */
export const HERO_STORY: readonly string[] = [
  "Onam Security scans an AWS account, a Microsoft 365 tenant and a GitHub repository, and finds one attack path: an internet-facing virtual machine, then a role that can read storage, then a bucket holding customer records. It ranks the path first and marks it critical.",
  `${AI_PRODUCT} investigates. Its Security agent confirms the path is reachable and attaches the evidence. It finds the owning team and raises a Jira ticket with the fix steps and a fix prompt for the developer's own AI assistant.`,
  `Or ${AI_PRODUCT} carries out the fix: it shows the exact change and its blast radius, and waits. A person approves. The change is carried out and recorded, the finding is marked fixed, and it can undo the fix if needed.`,
  "Nothing changes until a person approves that exact change. Blocking stays with your own tools.",
];
