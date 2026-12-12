/**
 * GENERATED — do not edit.
 *
 * Source of truth: marketing/facts/product.yaml (last verified 2026-12-11).
 * Regenerate: npm run facts:generate   (also runs as part of npm run build)
 *
 * Only facts marked `status: cleared` appear here. Disputed numbers are
 * deliberately absent rather than exported with a warning comment nobody reads.
 *
 * These constants cover the places a number is a VALUE. Numbers inside prose and
 * inside SVG diagrams are not importable — an SVG cannot import a constant, and
 * rewriting marketing copy into template literals costs more than it protects.
 * Those surfaces are covered by the fact gate instead, which greps what a human
 * would read. Between the two, every surface is checked.
 */

/** detection/analysis engines in the platform (retired products excluded) */
export const ENGINES = 30;

/** cloud services covered — the full definition catalog, all 7 clouds */
export const SERVICES = 679;

/** AWS · Azure · GCP · OCI · Alibaba Cloud · IBM Cloud · Kubernetes */
export const CLOUDS = 7;

/** active compliance frameworks in the live platform (119 with automated checks, 25 attestation-only) */
export const FRAMEWORKS = 144;

/** SaaS platforms covered by Onam SaaS security (owner statement) */
export const SAAS_PLATFORMS = 94;

/** CSPM posture rule definitions — the Check engine scope per CSPM_CONSTITUTION.md §11.2 */
export const CSPM_POSTURE_RULES = 11968;

/** all posture rule definitions across 7 clouds */
export const RULE_CATALOG_TOTAL = 13023;

/** CIEM (identity and entitlement) rules across the 7 clouds */
export const CIEM_RULES = 1493;

/** programming languages analysed by Onam Code Security static analysis (SAST) */
export const SAST_LANGUAGES = 17;

/** code security rules: code rules plus secret detectors (public wording: "781 code rules and 310 secret detectors") */
export const SAST_SECURITY_RULES_TOTAL = 1091;

/** package ecosystems covered by dependency analysis (SCA) */
export const DEPENDENCY_ECOSYSTEMS = 16;

/** CSPM posture rule definitions per cloud (rules.cspm_posture.per_cloud) */
export const CSPM_POSTURE_RULES_BY_CLOUD = {
  aws: 2653,
  oci: 2167,
  azure: 2191,
  gcp: 1601,
  alicloud: 1735,
  k8s: 1050,
  ibm: 571,
} as const;

/** all posture rule definitions per cloud (rules.catalog_total.per_cloud) */
export const RULE_CATALOG_BY_CLOUD = {
  aws: 3000,
  azure: 2324,
  oci: 2279,
  gcp: 1869,
  alicloud: 1785,
  k8s: 1101,
  ibm: 665,
} as const;

/** cloud services per cloud (services.per_cloud) */
export const SERVICES_BY_CLOUD = {
  aws: 148,
  azure: 123,
  gcp: 102,
  alicloud: 91,
  k8s: 78,
  oci: 69,
  ibm: 68,
} as const;

/** Date the facts file was last verified (product.yaml meta.last_verified), ISO yyyy-mm-dd. */
export const FACTS_LAST_VERIFIED = "2026-12-11";

/** Thousands-separated, for display. */
export const fmt = (n: number): string => n.toLocaleString("en-US");
