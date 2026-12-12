/**
 * Cookie consent banner — shown only when the configured analytics provider
 * actually sets cookies (today: GA4).
 *
 * Three rules this implementation exists to satisfy, all of which a decorative
 * "we use cookies" bar fails:
 *
 *  1. Nothing loads before the choice. The GA4 tag is injected by
 *     `loadAnalytics()` after a "granted" verdict, never from the document head.
 *  2. Declining is exactly as easy as accepting — one click, same size, same
 *     prominence, neither styled to be the obvious path.
 *  3. The choice persists, and declining is remembered. Only an unanswered
 *     visitor (`null`) sees the banner.
 *
 * Switching ANALYTICS to Plausible or "none" makes this render nothing, with no
 * other change needed — `analyticsNeedsConsent()` is the single switch.
 *
 * Phase 2 (rebuild plan B1, SPEC section 5, 12 Dec 2026): the view became a compact strip, 96 px tall at
 * 375 px and one 64 px row from 768 px, so it no longer covers hero calls to action. It is a non-modal region
 * ("Cookie choice"), placed right after the skip link. While it shows it sets `data-consent-open` and
 * `--consent-h` on <html> (the page pads its bottom by that height and the chat launcher stays away). The
 * footer's "Cookie settings" reopens it through `openConsentSettings()`; switching to Decline then withdraws
 * (`withdrawAnalytics()`). Wording is the SPEC's placeholder, pending mkt-writer and sme-compliance.
 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";

import { analyticsNeedsConsent, loadAnalytics, withdrawAnalytics } from "../../lib/analytics";
import {
  CONSENT_REOPEN_EVENT,
  CONSENT_UI_EVENT,
  readConsent,
  writeConsent,
  type ConsentState,
} from "../../lib/consent";

/**
 * "unknown" is the pre-hydration value. The server cannot read localStorage, so
 * it must render the same nothing the client renders on its first pass —
 * otherwise React reports a hydration mismatch and the banner flashes.
 */
type Resolved = ConsentState | null | "unknown";

// useLayoutEffect warns on the server; this component renders nothing there anyway.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function ConsentBanner() {
  const [consent, setConsent] = useState<Resolved>("unknown");
  /** Reopened from "Cookie settings": shows the current choice while it is open. */
  const [reopened, setReopened] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!analyticsNeedsConsent()) return;
    const stored = readConsent();
    setConsent(stored);
    // A returning visitor who already agreed gets the tag without being asked
    // again; loadAnalytics re-checks consent itself, so this cannot leak.
    if (stored === "granted") loadAnalytics();
    const reopen = () => setReopened(true);
    window.addEventListener(CONSENT_REOPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_REOPEN_EVENT, reopen);
  }, []);

  const showing =
    analyticsNeedsConsent() && (consent === null || (reopened && consent !== "unknown"));

  // Tell the page the strip is open and how tall it is (SPEC 5.2).
  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!showing || !el) {
      root.removeAttribute("data-consent-open");
      root.style.removeProperty("--consent-h");
      window.dispatchEvent(new Event(CONSENT_UI_EVENT));
      return;
    }
    const sync = () =>
      root.style.setProperty("--consent-h", `${Math.ceil(el.getBoundingClientRect().height)}px`);
    sync();
    root.setAttribute("data-consent-open", "");
    window.dispatchEvent(new Event(CONSENT_UI_EVENT));
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(sync);
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [showing]);

  function decide(state: ConsentState) {
    const focusWasInside = !!ref.current?.contains(document.activeElement);
    const previous = readConsent();
    writeConsent(state);
    setConsent(state);
    setReopened(false);
    if (state === "granted") loadAnalytics();
    else if (previous === "granted") withdrawAnalytics();
    // The strip unmounts; do not leave keyboard focus on <body> (SPEC 5.3).
    if (focusWasInside) requestAnimationFrame(() => document.getElementById("main")?.focus());
  }

  if (!showing) return null;

  const current = reopened && (consent === "granted" || consent === "denied") ? consent : null;
  // Equal weight is a legal requirement, not a style choice: if declining is visibly
  // harder than accepting, the consent is not freely given. Both are secondary buttons.
  const choice =
    "inline-flex h-11 min-w-[6.5rem] items-center justify-center rounded-sm border border-line-strong bg-white px-4 text-sm font-semibold text-ink transition hover:bg-paper-2 active:bg-brand-tint focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

  return (
    <section
      ref={ref}
      aria-label="Cookie choice"
      data-consent-banner=""
      className="fixed inset-x-0 bottom-0 z-[70] border-t border-line bg-paper print:hidden"
    >
      <div className="mx-auto flex max-w-[75rem] flex-col gap-2 px-4 pb-3 pt-[11px] md:flex-row md:items-center md:justify-between md:gap-6 md:py-[9.5px]">
        <p className="text-sm text-body">
          {current ? (
            <span className="text-caption">
              Current choice: {current === "granted" ? "Accepted" : "Declined"}
            </span>
          ) : (
            <>
              <span className="md:hidden">Google Analytics loads only if you agree.</span>
              <span className="hidden md:inline">
                Google Analytics loads only if you agree; decline and nothing loads.
              </span>
            </>
          )}
          <Link to="/company/privacy" className="ledger-link ml-4 hidden md:inline">
            Privacy policy
          </Link>
        </p>
        <div className="flex items-center justify-between gap-2 md:justify-end md:gap-3">
          <Link
            to="/company/privacy"
            className="ledger-link inline-flex min-h-11 items-center text-sm md:hidden"
          >
            Privacy policy
          </Link>
          <div className="flex gap-2 md:gap-3">
            <button type="button" onClick={() => decide("denied")} className={choice}>
              Decline
            </button>
            <button type="button" onClick={() => decide("granted")} className={choice}>
              Accept
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
