/**
 * Request-demo product keys (Release 2 phase 4, 14 Dec 2026). The public key for the AI product is
 * "agentic-soc"; the old "aiops" is still accepted from links and forms and stored as "agentic-soc".
 * Shared by src/routes/request-demo.tsx and src/lib/lead-capture.ts; tested in scripts/test-lead-capture.ts.
 */
export type DemoKey = "security" | "agentic-soc";

export const DEMO_KEYS: readonly DemoKey[] = ["security", "agentic-soc"];

const ALIASES: Record<string, DemoKey> = {
  security: "security",
  "agentic-soc": "agentic-soc",
  aiops: "agentic-soc",
};

/** A raw ?product= value or form value as a public key, or undefined when it is not a product. */
export function toDemoKey(raw: unknown): DemoKey | undefined {
  return typeof raw === "string" ? ALIASES[raw.trim().toLowerCase()] : undefined;
}

/** Products of interest from a form: aliases resolved, unknown values dropped, duplicates removed. */
export function normalizeDemoProducts(raw: unknown, max = 5): DemoKey[] {
  if (!Array.isArray(raw)) return [];
  const out: DemoKey[] = [];
  for (const x of raw) {
    const k = toDemoKey(x);
    if (k && !out.includes(k)) out.push(k);
  }
  return out.slice(0, max);
}
