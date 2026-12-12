import { parseStoredConsent, CONSENT_MAX_AGE_MS } from "../../../src/lib/consent";
const now = Date.UTC(2026, 11, 12);
const cases: [string | null, string | null][] = [
  [null, null], ["granted", null], ["denied", null], ["garbage", null],
  [JSON.stringify({ state: "granted", at: now - 1000 }), "granted"],
  [JSON.stringify({ state: "denied", at: now - CONSENT_MAX_AGE_MS + 1000 }), "denied"],
  [JSON.stringify({ state: "granted", at: now - CONSENT_MAX_AGE_MS - 1000 }), null],
  [JSON.stringify({ state: "granted", at: now + 60_000 }), null],
  [JSON.stringify({ state: "maybe", at: now }), null],
];
let fail = 0;
for (const [raw, want] of cases) { const got = parseStoredConsent(raw, now); const ok = got === want; if (!ok) fail++; console.log(ok ? "PASS" : "FAIL", JSON.stringify(raw), "->", got); }
console.log(`${cases.length - fail} of ${cases.length} pass`); process.exit(fail ? 1 : 0);
