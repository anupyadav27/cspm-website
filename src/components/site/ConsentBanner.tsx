/**
 * Cookie consent banner: shown only when the configured analytics provider
 * actually sets cookies (today: GA4).
 *
 * Three rules this implementation exists to satisfy, all of which a decorative
 * "we use cookies" bar fails:
 *
 *  1. Nothing loads before the choice. The GA4 tag is injected by
 *     `loadAnalytics()` after a "granted" verdict, never from the document head.
 *  2. Declining is exactly as easy as accepting: one click, same size, same
 *     prominence, neither styled to be the obvious path.
 *  3. The choice persists, and declining is remembered. Only an unanswered
 *     visitor (`null`) sees the banner.
 *
 * Switching ANALYTICS to Plausible or "none" makes this render nothing, with no
 * other change needed: `analyticsNeedsConsent()` is the single switch.
 *
 * Phase 2 (rebuild plan B1, SPEC section 5, 12 Dec 2026): the view became a compact strip, 96 px tall at
 * 375 px and one 64 px row from 768 px, so it no longer covers hero calls to action. It is a non-modal region
 * ("Cookie choice"), placed right after the skip link. While it shows it sets `data-consent-open` and
 * `--consent-h` on <html> (the page pads its bottom by that height and the chat launcher stays away). The
 * footer's "Cookie settings" reopens it through `openConsentSettings()`; switching to Decline then withdraws
 * (`withdrawAnalytics()`). Wording is the compliance SME's (verdict CONDITIONAL, 12 Dec 2026), word for word.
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
 * it must render the same nothing the client renders on its first pass -
 * otherwise React reports a hydration mismatch and the banner flashes.
 */
type Resolved = ConsentState | null | "unknown";

// useLayoutEffect warns on the server; this component renders nothing there anyway.
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function ConsentBanner() {
  const [consent, setConsent] = useState<Resolved>("unknown");
  /** Reopened from "Cookie settings": shows the current choice while it is open. */
  const [reopened, setReopened] = useState(false);
  /** Below 768 px: whether the full wording is open (one tap from the short line). */
  const [details, setDetails] = useState(false);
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
    "inline-flex h-11 min-w-[4.5rem] items-center justify-center rounded-sm border border-line-strong bg-white px-3 text-sm md:min-w-[6.5rem] md:px-4 font-semibold text-ink transition hover:bg-paper-2 active:bg-brand-tint focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

  const full =
    "We use Google Analytics to see which pages help. It runs only if you accept. If you decline, nothing loads. Change your mind any time in Cookie settings.";
  const currentNote = current && (
    <span className="ml-2 font-semibold text-ink">
      Current choice: {current === "granted" ? "Accepted" : "Declined"}
    </span>
  );

  return (
    <section
      ref={ref}
      aria-label="Cookie choice"
      data-consent-banner=""
      className="fixed inset-x-0 bottom-0 z-[70] border-t border-line bg-paper print:hidden"
      // Pinned to the viewport bottom; the safe-area inset keeps it clear of the home indicator, and its measured
      // height (inset included) pads the page via --consent-h so no content is ever left underneath it.
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {/* Below 768 px (plan B1: at most 100 px at 375): the SME's short line (two lines at 375), then Details, Privacy policy, Decline and
          Accept on one row. Details opens the SME's full sentence in one tap. From 768 px the full sentence shows. */}
      <div className="mx-auto flex max-w-[75rem] flex-col gap-1 px-4 pb-1.5 pt-1.5 md:flex-row md:items-center md:justify-between md:gap-6 md:py-[9.5px]">
        <p id="consent-text-short" className="text-sm leading-[1.125rem] text-body md:hidden">
          {details ? full : "We use Google Analytics to count visits, only if you accept."}
          {currentNote}
        </p>
        <p className="hidden text-sm text-body md:block">
          {full}
          {currentNote}
          <Link to="/company/privacy" className="ledger-link ml-4">
            Privacy policy
          </Link>
        </p>
        <div className="flex items-center justify-between gap-2 md:justify-end md:gap-3">
          <div className="flex items-center gap-3 md:hidden">
            <button
              type="button"
              aria-expanded={details}
              aria-controls="consent-text-short"
              onClick={() => setDetails((d) => !d)}
              className="ledger-link inline-flex min-h-11 items-center text-sm"
            >
              Details
            </button>
            <Link to="/company/privacy" className="ledger-link inline-flex min-h-11 items-center text-sm">
              Privacy policy
            </Link>
          </div>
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
