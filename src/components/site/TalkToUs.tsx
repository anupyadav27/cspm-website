/**
 * "Talk to us" — a contact launcher fixed bottom-right on every page (owner request, 13 Nov 2026;
 * restyled 14 Nov 2026 to read like an enterprise sales contact panel).
 *
 * Step 1: the visitor picks what they need (demo, pricing, partnership, technical question).
 * Step 2: a short form (name, work email, company, message) that goes through the same lead capture as
 *         /company/contact — stored in S3 first, then emailed to sales@ with a copy to Anup.
 * Footer: direct email and WhatsApp.
 *
 * Deliberately not a live-chat widget yet: nobody can promise an answer within minutes, and an unanswered
 * chat window does more harm than a form with an honest reply time. It never opens on its own, loads no
 * third-party script and sets no cookie, so it needs no consent. The consent banner sits above it (z-70).
 *
 * Conversion audit (27 Nov 2026):
 *  - "Start free" is the first option, then "Book a demo", both carrying the page as `from`.
 *  - The page goes into the lead's structured `page` field, not the message text.
 *  - It records each route change for lead attribution (src/lib/lead-source.ts); it is the one
 *    component mounted on every page.
 *  - Below 640px it is an icon-only 48px button.
 *
 * Placement (rebuild plan B2, phase 2 SPEC 6.1 and 6.2, 12 Dec 2026). The old guard avoided only submit
 * buttons and sticky bars and still sat on fields, pagers and play buttons on 31 of 57 sampled pages. Now:
 *  - it is not rendered on pages that are contact forms themselves (CONTACT_FORM_PAGES), while the consent
 *    strip is unanswered (so the strip never hides it), or while the header's mobile drawer is open
 *    (`data-nav-drawer-open` on <html>); it still records the visit for lead attribution on every page;
 *  - its closed button, grown by 8 px, is compared with every visible target (TARGETS) on scroll, resize,
 *    body resize and route change; on a hit it yields (120 ms fade, then `visibility: hidden` and `inert`)
 *    and comes back once no hit has been seen for 150 ms. It never yields while it has focus or is open.
 *  - on pages that ask for it (`data-float-avoid-text`, set by SiteLayout `floatAvoidText`), it also yields over
 *    plain text (competitor pages, 31 Dec 2026).
 */

import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Code2,
  Handshake,
  Mail,
  MessageSquare,
  MonitorPlay,
  Receipt,
  Rocket,
  X,
} from "@/components/site/icons";

import { submitLead } from "@/lib/lead-capture";
import { recordVisitInWindow } from "@/lib/lead-source";
import { cn } from "@/lib/utils";
import { CompassMark } from "@/components/site/Logo";
import { analyticsNeedsConsent } from "@/lib/analytics";
import { CONSENT_UI_EVENT, isConsentStripOpen, readConsent } from "@/lib/consent";

/** Everything the closed button must never sit on (SPEC 6.2), plus sticky bars marked for it. */
const TARGETS =
  'a[href], button, input:not([type="hidden"]), select, textarea, summary, iframe, video[controls], [role="button"], [role="link"], [tabindex]:not([tabindex="-1"]), [data-float-avoid], .sticky.bottom-0';

/**
 * Pages that are a contact form themselves: a second contact form floating over them only gets in the way.
 * `/start-free` covers everything under it (including /start-free/thanks). `/audit-scan` is added by the
 * session lead's decision of 12 Dec 2026 (it folds into Start free).
 */
const CONTACT_FORM_PAGES = [
  "/start-free",
  "/request-demo",
  "/company/contact",
  "/partners",
  "/audit-scan",
];
function isContactFormPage(pathname: string): boolean {
  const p = pathname.replace(/\/+$/, "") || "/";
  return CONTACT_FORM_PAGES.some(
    (f) => p === f || (f === "/start-free" && p.startsWith("/start-free/")),
  );
}

/** The closed button's box is grown by this much on every side before the hit test. */
const GAP = 8;
type Box = { left: number; right: number; top: number; bottom: number };
const overlaps = (r: Box, box: Box) =>
  r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top;

/** True when a rendered line of text inside a `data-float-avoid-text` page falls in `box`. */
function coversText(box: Box): boolean {
  const range = document.createRange();
  for (const root of document.querySelectorAll("[data-float-avoid-text]")) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.nodeValue?.trim()) continue;
      // The line boxes, not the block: a short last line leaves room beside it. Hidden text has none.
      range.selectNodeContents(n);
      if (!overlaps(range.getBoundingClientRect(), box)) continue;
      for (const r of range.getClientRects()) if (r.width > 1 && overlaps(r, box)) return true;
    }
  }
  return false;
}
/** How long the launcher stays away after the last hit, so it does not flicker over a run of links. */
const RETURN_AFTER_MS = 150;

const WHATSAPP = "919871585677";
const SALES = "sales@onamsecurity.com";
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const NAVY = "#12191A";

type Topic = { key: string; title: string; detail: string; icon: typeof Receipt };
const TOPICS: Topic[] = [
  { key: "pricing", title: "Pricing and plans", detail: "Get a quote for your cloud estate", icon: Receipt },
  { key: "partner", title: "Partner with us", detail: "MSSPs, resellers and cloud partners", icon: Handshake },
  { key: "technical", title: "Technical question", detail: "Clouds, integrations, deployment", icon: Code2 },
  { key: "other", title: "Something else", detail: "Anything we can help with", icon: MessageSquare },
];

// The company's compass mark (Logo.tsx), teal on the white chip. Never the AI's mark.
function Mark() {
  return <CompassMark size={20} tone="paper" />;
}

export function TalkToUs() {
  const [open, setOpen] = useState(false);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "", website: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const pathname = useRouterState({ select: (st) => st.location.pathname });
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [covering, setCovering] = useState(false);
  // Client-only facts: whether the consent strip or the mobile drawer is open. Until mounted, render nothing,
  // so the launcher never flashes on a first visit before the strip appears.
  const [mounted, setMounted] = useState(false);
  const [consentOpen, setConsentOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hidden = isContactFormPage(pathname) || !mounted || consentOpen || drawerOpen;

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      // Before the strip has rendered, an unanswered visitor still counts as "strip open".
      setConsentOpen(isConsentStripOpen() || (analyticsNeedsConsent() && readConsent() === null));
      setDrawerOpen(root.hasAttribute("data-nav-drawer-open"));
    };
    sync();
    setMounted(true);
    const mo = new MutationObserver(sync);
    mo.observe(root, {
      attributes: true,
      attributeFilter: ["data-consent-open", "data-nav-drawer-open"],
    });
    window.addEventListener(CONSENT_UI_EVENT, sync);
    return () => {
      mo.disconnect();
      window.removeEventListener(CONSENT_UI_EVENT, sync);
    };
  }, []);

  // Lead attribution: remember the visit's landing page and the previous page.
  useEffect(() => {
    recordVisitInWindow();
  }, [pathname]);

  // Never over an interactive element (SPEC 6.2): yield on a hit, come back 150 ms after the last one.
  useEffect(() => {
    if (hidden) return;
    let raf = 0;
    let lastHit = 0;
    let returnTimer = 0;
    const check = () => {
      raf = 0;
      const wrap = wrapRef.current;
      const btn = buttonRef.current;
      if (!wrap || !btn) return;
      if (open || wrap.contains(document.activeElement)) {
        setCovering(false);
        return;
      }
      const b = btn.getBoundingClientRect();
      if (b.width === 0) return;
      const box = {
        left: b.left - GAP,
        right: b.right + GAP,
        top: b.top - GAP,
        bottom: b.bottom + GAP,
      };
      let hit = false;
      for (const t of document.querySelectorAll<HTMLElement>(TARGETS)) {
        if (wrap.contains(t)) continue;
        const r = t.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) continue;
        if (!overlaps(r, box)) continue;
        if (
          t.checkVisibility &&
          !t.checkVisibility({ opacityProperty: true, visibilityProperty: true })
        )
          continue;
        hit = true;
        break;
      }
      if (!hit) hit = coversText(box);
      const now = performance.now();
      if (hit) {
        lastHit = now;
        setCovering(true);
      } else if (now - lastHit >= RETURN_AFTER_MS) {
        setCovering(false);
      } else if (!returnTimer) {
        returnTimer = window.setTimeout(
          () => {
            returnTimer = 0;
            schedule();
          },
          RETURN_AFTER_MS - (now - lastHit),
        );
      }
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Layout can change without a scroll (a form expanding, an error appearing, content loading).
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    ro?.observe(document.body);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (returnTimer) window.clearTimeout(returnTimer);
    };
  }, [open, pathname, hidden]);

  function reset() {
    setTopic(null);
    setState("idle");
    setError("");
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return setError("Please add your name.");
    if (!EMAIL_RE.test(form.email.trim())) return setError("Please add a valid work email.");
    if (!form.message.trim()) return setError("Please add a short message.");
    setError("");
    setState("sending");
    try {
      const page = typeof window !== "undefined" ? window.location.pathname : "";
      await submitLead({
        form: "talk-to-us",
        data: {
          kind: "contact",
          name: form.name,
          email: form.email,
          company: form.company,
          reason: `Talk to us: ${topic?.title ?? "General"}`,
          message: form.message,
          // The panel is on the page the visitor is reading, so that page is the source.
          page: page || "/",
          website: form.website,
        },
      });
      setState("sent");
    } catch {
      setState("error");
    }
  }

  const field =
    "mt-1.5 w-full rounded-md border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-on-night-muted focus:outline-none focus:ring-2 focus:ring-brand/25 focus:border-brand";
  const label = "block text-sm font-medium text-ink";

  if (hidden) return null;

  return (
    <div
      ref={wrapRef}
      data-chat-launcher=""
      className={cn(
        "fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-[60] flex flex-col items-end gap-3 print:hidden transition-[opacity,visibility] duration-[120ms] motion-reduce:transition-none",
        covering && "invisible opacity-0",
      )}
      inert={covering || undefined}
    >
      {open && (
        <div
          role="dialog"
          aria-label="Talk to the Onam team"
          className="flex max-h-[calc(100vh-6.5rem)] w-[min(24rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-xl border border-line bg-white"
        >
          {/* Header */}
          <div className="relative px-6 pb-6 pt-5 text-white" style={{ background: NAVY }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-md bg-white">
                  <Mark />
                </span>
                <span className="text-sm font-semibold tracking-tight">Onam Security</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="rounded-md p-1 text-white/70 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h2 className="mt-5 font-display text-xl font-semibold leading-tight tracking-tight !text-white">
              {state === "sent" ? "Thank you" : topic ? topic.title : "How can we help?"}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-white/75">
              Talk to a cloud security specialist. We reply within one business day.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto">
            {state === "sent" ? (
              <div className="px-6 py-10 text-center">
                <CheckCircle2 className="mx-auto h-10 w-10 text-pass" />
                <p className="mt-4 font-semibold text-ink">Your message is with our team.</p>
                <p className="mt-1.5 text-sm text-body">
                  We'll reply to {form.email || "you"} within one business day.
                </p>
                <button
                  type="button"
                  onClick={reset}
                  className="mt-6 text-sm ledger-link font-semibold"
                >
                  Send another message
                </button>
              </div>
            ) : !topic ? (
              <div className="px-4 py-4">
                <Link
                  to="/start-free"
                  search={{ from: pathname } as never}
                  onClick={() => setOpen(false)}
                  className="group flex items-center gap-3 rounded-lg bg-action px-4 py-3.5 text-white hover:bg-action-hover"
                >
                  <Rocket className="h-5 w-5 shrink-0" />
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">Start free</span>
                    <span className="block text-xs text-white/80">Up to 25 units, read-only scanning, no card</span>
                  </span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <Link
                  to="/request-demo"
                  search={{ from: pathname } as never}
                  onClick={() => setOpen(false)}
                  className="group mt-2 flex items-center gap-3 rounded-lg border border-line px-4 py-3 text-ink hover:border-brand"
                >
                  <MonitorPlay className="h-5 w-5 shrink-0 text-brand" />
                  <span className="flex-1">
                    <span className="block text-sm font-semibold">Book a demo</span>
                    <span className="block text-xs text-caption">See Onam on your own cloud estate</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-on-night-muted transition-transform group-hover:translate-x-0.5" />
                </Link>
                <ul className="mt-3 divide-y divide-line rounded-lg border border-line">
                  {TOPICS.map((t) => (
                    <li key={t.key}>
                      {t.key === "partner" ? (
                        // Partners get the full partner request form (owner, 29 Nov 2026).
                        <Link
                          to="/partners"
                          onClick={() => setOpen(false)}
                          className="group flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-tint text-brand">
                            <t.icon className="h-4 w-4" />
                          </span>
                          <span className="flex-1">
                            <span className="block text-sm font-semibold text-ink">{t.title}</span>
                            <span className="block text-xs text-caption">{t.detail}</span>
                          </span>
                          <ChevronRight className="h-4 w-4 text-on-night-muted group-hover:text-brand" />
                        </Link>
                      ) : (
                      <button
                        type="button"
                        onClick={() => setTopic(t)}
                        className="group flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-surface"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-brand-tint text-brand">
                          <t.icon className="h-4 w-4" />
                        </span>
                        <span className="flex-1">
                          <span className="block text-sm font-semibold text-ink">{t.title}</span>
                          <span className="block text-xs text-caption">{t.detail}</span>
                        </span>
                        <ChevronRight className="h-4 w-4 text-on-night-muted group-hover:text-brand" />
                      </button>
                      )}
                    </li>
                  ))}
                </ul>
                {/* Job seekers were writing to sales (Nov 2026); send them straight to careers. */}
                <Link
                  to="/company/careers"
                  onClick={() => setOpen(false)}
                  className="mt-3 flex items-center justify-between px-1 text-xs text-caption hover:text-ink"
                >
                  <span>Looking for a job? See open roles</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <form onSubmit={send} noValidate className="space-y-3.5 px-6 py-5">
                <button
                  type="button"
                  onClick={reset}
                  className="-mt-1 inline-flex items-center gap-1 text-xs font-semibold text-caption hover:text-ink"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> All topics
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <label className={label}>
                    Full name
                    <input className={field} value={form.name} autoComplete="name"
                      onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  </label>
                  <label className={label}>
                    Company
                    <input className={field} value={form.company} autoComplete="organization"
                      onChange={(e) => setForm({ ...form, company: e.target.value })} />
                  </label>
                </div>
                <label className={label}>
                  Work email
                  <input className={field} type="email" value={form.email} autoComplete="email" placeholder="you@company.com"
                    onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </label>
                <label className={label}>
                  How can we help?
                  <textarea className={`${field} min-h-[92px] resize-y`} value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })} />
                </label>
                {/* Honeypot: hidden from people, filled by bots. */}
                <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden"
                  value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} />
                {error && <p className="text-xs text-critical">{error}</p>}
                {state === "error" && (
                  <p className="text-xs text-critical">
                    Sorry, that didn't send. Please email <a className="underline" href={`mailto:${SALES}`}>{SALES}</a>.
                  </p>
                )}
                <button
                  type="submit"
                  disabled={state === "sending"}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
                  style={{ background: NAVY }}
                >
                  {state === "sending" ? "Sending…" : "Send to our team"}
                  {state !== "sending" && <ArrowRight className="h-4 w-4" />}
                </button>
                <p className="text-xs leading-relaxed text-caption">
                  We use these details only to reply to you. See our{" "}
                  <Link to="/company/privacy" className="underline hover:text-ink" onClick={() => setOpen(false)}>
                    privacy policy
                  </Link>
                  .
                </p>
              </form>
            )}
          </div>

          {/* Direct contact */}
          <div className="flex items-center justify-between gap-3 border-t border-line bg-surface px-6 py-3 text-xs">
            <a href={`mailto:${SALES}`} className="inline-flex items-center gap-1.5 font-medium text-ink hover:text-brand">
              <Mail className="h-3.5 w-3.5" /> {SALES}
            </a>
            <a
              href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hello Onam team, ")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-pass hover:underline"
            >
              WhatsApp
            </a>
          </div>
        </div>
      )}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close contact panel" : "Talk to our team"}
        className="group inline-flex h-12 w-12 items-center justify-center gap-2.5 rounded-full text-sm font-semibold text-white transition-transform sm:h-auto sm:w-auto sm:justify-start sm:py-2 sm:pl-2 sm:pr-5"
        style={{ background: NAVY }}
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white">
          {open ? <X className="h-4 w-4 text-ink" /> : <Mark />}
        </span>
        {/* Icon-only below 640px so it covers less of the page (audit F5); the aria-label names it. */}
        <span className="hidden sm:inline">{open ? "Close" : "Talk to our team"}</span>
      </button>
    </div>
  );
}
