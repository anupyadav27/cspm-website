// Homepage hero demo card (HERO-SPEC.md section 8 test list; Release 2 phase 3, EXEC-TASK-2378318b04).
// Run: npx tsx scripts/test-hero-demo.ts
//
// Checks:
//   1. the script is ordered, starts at F0, ends at F17 (21 to 23 s run), every frame names its lane;
//   2. frameAt() returns F0 at 0 and F17 from the end of the run (the still / reduced-motion frame);
//   3. acceptance check 8, rewritten for the live status (owner ruling 12 Dec 2026): the caption is present and says
//      "Illustration, sample data"; LANE3_STATUS is "Live"; no visible string says "early access";
//   4. copy rule (owner, 13 Dec 2026): no count next to a count noun, no hosting region, no em-dash, no claim
//      without a cleared fact (false-positive flagging, "writes no code");
//   5. the component reads its strings from the data file: no literal product name or status typed in the card.
import fs from "node:fs";
import path from "node:path";
import { HERO_COPY, HERO_END, HERO_RUN_SECONDS, HERO_SCRIPT, HERO_STORY, LANE3_STATUS, frameAt } from "../src/data/hero-demo";

const root = path.resolve(import.meta.dirname, "..");
let pass = 0, fail = 0;
const check = (name: string, ok: boolean, detail = "") => {
  ok ? pass++ : fail++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `: ${detail}` : ""}`);
};

// ---- 1. Script order ----------------------------------------------------------------------
check("script starts at F0, time 0", HERO_SCRIPT[0].id === "F0" && HERO_SCRIPT[0].at === 0);
check("script ends at F17", HERO_SCRIPT[HERO_END].id === "F17");
check("frames are F0..F17 in order", HERO_SCRIPT.every((f, i) => f.id === `F${i}`), HERO_SCRIPT.map((f) => f.id).join(","));
check("times strictly increase", HERO_SCRIPT.every((f, i) => i === 0 || f.at > HERO_SCRIPT[i - 1].at));
check("run is 21 to 23 s", HERO_RUN_SECONDS >= 21 && HERO_RUN_SECONDS <= 23, `${HERO_RUN_SECONDS} s`);
check("every frame after F0 names lane 1, 2 or 3", HERO_SCRIPT.slice(1).every((f) => [1, 2, 3].includes(f.lane)));
check("lanes never go backwards", HERO_SCRIPT.every((f, i) => i === 0 || f.lane >= HERO_SCRIPT[i - 1].lane));
check("approve moment F13 lands at 15 s", HERO_SCRIPT[13].at === 15);

// ---- 2. Still frame -----------------------------------------------------------------------
check("frameAt(0) is F0", HERO_SCRIPT[frameAt(0)].id === "F0");
check("frameAt(end) is F17", HERO_SCRIPT[frameAt(HERO_RUN_SECONDS)].id === "F17");
check("frameAt(after end) holds F17", HERO_SCRIPT[frameAt(HERO_RUN_SECONDS + 60)].id === "F17");

// ---- 3. Acceptance check 8 (live) ---------------------------------------------------------
const strings: string[] = [];
const walk = (v: unknown) => {
  if (typeof v === "string") strings.push(v);
  else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === "object") Object.values(v).forEach(walk);
};
walk(HERO_COPY);
walk(HERO_STORY);
walk(HERO_SCRIPT.map((f) => f.note));
const all = strings.join("\n");
check("caption present", HERO_COPY.caption.length > 0);
check('caption says "Illustration, sample data"', HERO_COPY.caption.startsWith("Illustration, sample data"));
check('window tag says "Illustration, sample data"', HERO_COPY.tag === "Illustration, sample data");
check('LANE3_STATUS is "Live"', LANE3_STATUS === "Live", LANE3_STATUS);
check('no "early access" in any hero string', !/early access/i.test(all));
check("lanes 2 and 3 are Onam Agentic SOC", HERO_COPY.products[1] === "Onam Agentic SOC" && HERO_COPY.products[2] === "Onam Agentic SOC");
check("lane 1 is Onam Security", HERO_COPY.products[0] === "Onam Security");

// ---- 4. Copy rule and cleared facts --------------------------------------------------------
const COUNT_NOUN = /\b(\d[\d,]*|one|two|three|four|five|six|seven|eight|nine|ten|dozens|hundreds|thousands)\s+(\w+\s+){0,2}(rules?|frameworks?|clouds?|services?|engines?|languages?|ecosystems?|detectors?|checks?|controls?|providers?|platforms?|benchmarks?|agents?|integrations?)\b/i;
const countHit = strings.find((s) => COUNT_NOUN.test(s));
check("no count next to a count noun", !countHit, countHit ?? "");
const region = strings.find((s) => /\b(US|Europe|India|EU|in-region|region you choose|hosted in)\b/.test(s));
check("no hosting region", !region, region ?? "");
check("no em-dash", !all.includes("—"));
check("no false-positive claim (soc_false_positive_flagging not cleared)", !/false positive|true positive/i.test(all));
check('no "writes no code" (security_fix_branch_pull_request scheduled, Release 3)', !/writes no code/i.test(all));
check("no re-scan claim (aud-claims round 2)", !/re-?scan/i.test(all));
check('undo worded as "can undo" (limits.yaml soc_undo_applied_fix)', !/undo (ready|available|is ready)/i.test(all) && /can undo/.test(all));
check("no fake console claim", !/real console|screenshot|captured/i.test(all));
check('no old name "Onam AI"', !/\bOnam AI\b/.test(all));

// ---- 5. The card types no product name, status or number ----------------------------------
const card = fs.readFileSync(path.join(root, "src/components/site/home/HeroDemoCard.tsx"), "utf8")
  .split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
// JSX text between a tag and a closing tag on one line, e.g. ">Approve</span>" (strings must come from the data file).
const jsxText = [...card.matchAll(/>\s*([A-Za-z][A-Za-z ,.']*?)\s*<\//g)].map((m) => m[1].trim()).filter(Boolean);
const allowed = new Set(["Replay", "Play", "Pause"]);
const typed = jsxText.filter((s) => !allowed.has(s));
check("no visible text typed in HeroDemoCard.tsx (all from src/data/hero-demo.ts)", typed.length === 0, typed.join(" | "));
check("card has no literal product name", !/Onam (Security|Agentic SOC)/.test(card));
check("card reads LANE3_STATUS", card.includes("{LANE3_STATUS}"));
check("pause control is a real button with aria-pressed", /<button[\s\S]{0,200}aria-pressed/.test(card));
check("phone hit area for Pause/Replay is 44 px (h-11 min-w-11)", /h-11 min-w-11/.test(card));
check("scene is aria-hidden", card.includes('aria-hidden="true"'));
check("reduced motion and no-JS show the still frame", card.includes("motion-reduce:hidden") && card.includes("motion-reduce:block") && card.includes("<noscript>"));
check("lane headers are not dimmed with opacity (text contrast in every state)", !/opacity-60/.test(card));
check("caption is the figure's first child, above the card (in view at 1366 x 768)", /<figure[^>]*>[\s\S]{0,200}<figcaption id="hero-demo-caption"/.test(card));
check("phone card height is 520 px (HERO-SPEC section 6)", /flex h-\[520px\] flex-col/.test(card));
check("crown-jewel red border only while the path is open", /crown = i === 2 && t >= 3\.4 && !closed/.test(card));

console.log(`\n${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
