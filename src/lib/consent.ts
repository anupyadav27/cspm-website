/**
 * Analytics consent: storage and state.
 *
 * GA4 sets cookies, so under GDPR/PECR it may not run in the EU/UK until the
 * visitor opts in. "Opt in" has a specific meaning: the tag must not load
 * before the choice is made, and declining must be exactly as easy as
 * accepting. A banner that merely announces cookies while the tracker is
 * already running is not consent: it is a notice, and it does not comply.
 *
 * So consent is stored here and the GA4 tag is injected from the client only
 * after a "granted" verdict: see `loadAnalytics()` in ./analytics. Nothing
 * about analytics is server-rendered into the document head.
 *
 * Deliberately localStorage and not a cookie: a consent cookie would itself be
 * a cookie set before consent. Strictly it would be exempt as "necessary", but
 * localStorage sidesteps the argument entirely and survives just as long.
 *
 * `null` means "not yet asked" and is distinct from "denied": only `null`
 * shows the banner, so a visitor who declines is not asked again on the next
 * page.
 */

export type ConsentState = "granted" | "denied";

/** Bumping this re-asks everyone: use it if the set of tags materially changes. */
const STORAGE_KEY = "onam.analytics-consent.v1";

/** A choice is asked again after 12 months (compliance SME, 12 Dec 2026). */
export const CONSENT_MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

/**
 * Stored value: JSON `{"state":"granted"|"denied","at":<ms since epoch>}`. A value with no timestamp (the
 * earlier plain "granted"/"denied" format) or one older than 12 months counts as "not yet asked", so the strip
 * shows again and no tag loads until the visitor answers.
 */
export function parseStoredConsent(raw: string | null, now: number = Date.now()): ConsentState | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as { state?: unknown; at?: unknown };
    if ((v.state !== "granted" && v.state !== "denied") || typeof v.at !== "number") return null;
    if (!(v.at <= now) || now - v.at > CONSENT_MAX_AGE_MS) return null;
    return v.state;
  } catch {
    return null;
  }
}

export function readConsent(): ConsentState | null {
  // Guard for SSR: this module is imported by a component that renders on the
  // server, where localStorage does not exist.
  if (typeof window === "undefined") return null;
  try {
    return parseStoredConsent(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    // Safari private mode and hardened browsers throw on localStorage access.
    // Failing closed (treat as "not asked") is the privacy-safe default: worst
    // case the visitor sees the banner again, and no tag loads meanwhile.
    return null;
  }
}

export function writeConsent(state: ConsentState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ state, at: Date.now() }));
  } catch {
    // If we cannot persist the choice we still honour it for this page view;
    // the banner simply returns on the next navigation.
  }
}

/**
 * Whether the consent strip is showing, for the rest of the page (phase 2 SPEC 5.2 and 6.1).
 *
 * The strip sets `data-consent-open` and `--consent-h` (its measured height) on <html> while it shows, and
 * fires CONSENT_UI_EVENT whenever that changes. The chat launcher is not rendered while the strip is open,
 * and styles.css pads the page bottom by `--consent-h` so the last content can be scrolled clear of it.
 */
export const CONSENT_UI_EVENT = "onam:consent-ui";
/** Fired by "Cookie settings" (footer) to reopen the strip so a visitor can change or withdraw a choice. */
export const CONSENT_REOPEN_EVENT = "onam:consent-reopen";

export function isConsentStripOpen(): boolean {
  return (
    typeof document !== "undefined" && document.documentElement.hasAttribute("data-consent-open")
  );
}

/** Reopen the consent strip. For the footer's "Cookie settings" button (SPEC 4 and 5.4). */
export function openConsentSettings(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(CONSENT_REOPEN_EVENT));
}
