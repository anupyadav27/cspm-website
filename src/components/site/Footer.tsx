/**
 * Footer (phase 2 SPEC section 3).
 *
 * - One `<nav aria-label="Footer">` (replacing "Products" and "Site"), five columns from src/data/site-nav.ts:
 *   Onam Security, Onam Agentic SOC (Live), Solutions, Resources, Company. Pricing sits in the Onam Security column.
 * - Brand name only ("Onam Security"); no legal entity anywhere.
 * - Marketplace line kept; then the offer pair (Start free primary, Book a demo); then the legal line with Privacy,
 *   Terms, a "Cookie settings" button that reopens the consent strip (withdrawal), and the social links unchanged.
 * - Link rows at least 32 px tall at 375 and 24 px at 1440 (C-5). 375: two columns, offer pair stacked full width.
 */
import { Link } from "@tanstack/react-router";
import { MarketplaceLine } from "@/components/site/MarketplaceStrip";
import { Logo } from "./Logo";
import { Youtube, Twitter, Linkedin, type LucideIcon } from "@/components/site/icons";
import { OfferButtons } from "@/components/site/ledger/OfferBand";
import { openConsentSettings } from "@/lib/consent";
import { FOOTER_COLUMNS, FOOTER_LEGAL, FOOTER_OFFER_LINE, type NavItem } from "@/data/site-nav";
import { LiveTag } from "./Navbar";

/** Official brand profiles. Mirrored in the Organization `sameAs` array. */
const SOCIALS: { label: string; href: string; icon?: LucideIcon; text?: string }[] = [
  {
    label: "Onam Security on LinkedIn",
    href: "https://www.linkedin.com/company/onamsecurity/",
    icon: Linkedin,
  },
  { label: "Onam Security on GitHub", href: "https://github.com/onamsecurity", text: "GitHub" },
  {
    label: "Onam Security on YouTube",
    href: "https://www.youtube.com/@Onamsecurity",
    icon: Youtube,
  },
  { label: "Onam Security on X", href: "https://x.com/onamsecurity", icon: Twitter },
];

const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
// Hit area at least 44 px tall (WCAG 2.5.5) with no visual change: the link grows to 44 px and an
// equal negative margin gives the space back, so rows sit where they did at 32 px (24 px on lg).
const linkCls = `inline-flex min-h-11 -my-1.5 items-center text-sm text-body hover:text-brand hover:underline hover:decoration-1 hover:underline-offset-[3px] lg:-my-2.5 ${FOCUS}`;
const headCls = "font-mono text-xs uppercase tracking-[0.04em] text-ink";

function FooterLink({ l }: { l: NavItem }) {
  return (
    <Link to={l.href as never} search={l.search as never} className={linkCls}>
      {l.title}
    </Link>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto max-w-[75rem] px-4 py-12 md:px-8 lg:py-16 xl:px-0">
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-5"
        >
          {FOOTER_COLUMNS.map((c) => (
            <div key={c.title}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <p className={headCls}>{c.title}</p>
                {c.status && <LiveTag label={c.status} />}
              </div>
              {c.groups.map((g, gi) => (
                <div key={gi} className={gi > 0 ? "mt-5" : undefined}>
                  {g.heading && <p className={`${headCls} mb-1 text-caption`}>{g.heading}</p>}
                  <ul className="lg:space-y-2">
                    {g.links.map((l) => (
                      <li key={l.title + l.href}>
                        <FooterLink l={l} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </nav>

        <MarketplaceLine className="mt-12 border-t border-line pt-6" />

        <div className="mt-6 flex flex-col gap-4 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
          <p className="text-base text-ink">{FOOTER_OFFER_LINE}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <OfferButtons lead="start" stacked />
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-line pt-6 md:flex-row md:flex-wrap md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Logo />
            <span className="text-sm text-caption">© 2026 Onam Security</span>
            {FOOTER_LEGAL.map((l) => (
              <FooterLink key={l.href} l={l} />
            ))}
            <button type="button" onClick={openConsentSettings} className={linkCls}>
              Cookie settings
            </button>
          </div>
          {/* Keep in sync with the Organization `sameAs` array in __root.tsx. */}
          <div className="flex items-center gap-2">
            {SOCIALS.map((s) => (
              <a
                key={s.href}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                title={s.label}
                className={`${s.icon ? "w-8" : "px-2"} grid h-8 place-items-center rounded-sm border border-line bg-white text-caption hover:border-line-strong hover:text-brand ${FOCUS}`}
              >
                {s.icon ? (
                  <s.icon className="h-4 w-4" />
                ) : (
                  <span className="text-xs font-medium">{s.text}</span>
                )}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
