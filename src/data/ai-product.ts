/**
 * The one name of Onam's AI product: the AI security analyst and agentic SOC as ONE product
 * (owner, 11 Dec 2026), formerly Onam AI. Tagline: "The AI SOC that fixes, with your approval."
 * It investigates, identifies the owner of each finding and raises a Jira or ServiceNow ticket for it and carries
 * out a fix itself after the customer approves that exact change, with undo. Live (owner ruling
 * 12 Dec 2026). Containment and runtime response through EDR are planned. Auto-run of safe fixes
 * is off by default. Facts: product.yaml ai_product_fix_step; limits.yaml soc_* keys.
 *
 * Swap the name here. The older OPS_PRODUCT ("Onam AI") constant was removed on 12 Dec 2026.
 */
export const AI_PRODUCT = "Onam Agentic SOC";

/** The product tagline (owner, 11 Dec 2026; product.yaml ai_product_fix_step.product_name_note). */
export const AI_PRODUCT_TAGLINE = "The AI SOC that fixes, with your approval.";
