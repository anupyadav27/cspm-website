/**
 * OfferBand: the closing offer band (band type 7, phase 2 SPEC section 9). The only centred band.
 *
 * - Two buttons labelled exactly "Start free" and "Book a demo". `lead="start"` (default) makes Start free the
 *   primary; `lead="demo"` reverses them (Onam Agentic SOC pages and Trust). One primary per band.
 * - Start free carries `from` (the current path), as the header does; Book a demo carries `product` where known
 *   (`security` or `agentic-soc`, the request-demo keys) and `from`.
 * - Links that used to be buttons (pricing, docs, "how to connect") move to `tertiary` or `related`, so no internal
 *   link is lost.
 * - `compact` is the docs variant (9.3): a 1 px ruled box inside the article column, left-aligned, no ground change.
 * - Copy (`title`, `line`) is mkt-writer's; templates pass their existing closing copy through unchanged.
 */
import { type ReactNode, useId } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export type OfferLink = { label: string; to: string; params?: Record<string, string>; search?: Record<string, string> };
/** Request-demo product keys. "agentic-soc" since phase 4; the form still accepts the old "aiops" as an alias. */
export type DemoProduct = "security" | "agentic-soc";

export const BTN_PRIMARY =
  "inline-flex min-h-11 items-center justify-center rounded-sm bg-action px-5 text-base font-semibold text-white transition-colors hover:bg-action-hover active:bg-action-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";
export const BTN_SECONDARY =
  "inline-flex min-h-11 items-center justify-center rounded-sm border border-line-strong bg-white px-5 text-base font-semibold text-ink transition-colors hover:bg-paper-2 active:bg-brand-tint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

function OfferLinkEl({ link, className, children }: { link: OfferLink; className?: string; children?: ReactNode }) {
  // Plain anchors for hashes and absolute URLs; router links for site routes.
  if (/^(https?:|mailto:|#)/.test(link.to)) {
    return (
      <a href={link.to} className={className}>
        {children ?? link.label}
      </a>
    );
  }
  return (
    <Link to={link.to as never} params={link.params as never} search={link.search as never} className={className}>
      {children ?? link.label}
    </Link>
  );
}

export function OfferButtons({
  lead = "start",
  product,
  stacked,
}: {
  lead?: "start" | "demo";
  product?: DemoProduct;
  stacked?: boolean;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const start = (
    <Link
      key="start"
      to="/start-free"
      search={{ from: pathname } as never}
      className={cn(lead === "start" ? BTN_PRIMARY : BTN_SECONDARY, stacked && "w-full sm:w-auto")}
    >
      Start free
    </Link>
  );
  const demo = (
    <Link
      key="demo"
      to="/request-demo"
      search={(product ? { product, from: pathname } : { from: pathname }) as never}
      className={cn(lead === "demo" ? BTN_PRIMARY : BTN_SECONDARY, stacked && "w-full sm:w-auto")}
    >
      Book a demo
    </Link>
  );
  return <>{lead === "start" ? [start, demo] : [demo, start]}</>;
}

export function OfferBand({
  title,
  line,
  label = "Next step",
  lead = "start",
  product,
  tertiary,
  related,
  relatedLabel = "Related",
  compact,
  id,
}: {
  title: ReactNode;
  line?: ReactNode;
  label?: string;
  lead?: "start" | "demo";
  product?: DemoProduct;
  tertiary?: OfferLink;
  related?: OfferLink[];
  relatedLabel?: string;
  compact?: boolean;
  id?: string;
}) {
  const headingId = useId();

  if (compact) {
    return (
      <section
        id={id}
        data-band={7}
        aria-labelledby={headingId}
        className="mt-10 flex flex-col gap-4 rounded-sm border border-line bg-white p-5 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <h2 id={headingId} className="text-lg font-semibold text-ink">
            {title}
          </h2>
          {line && <p className="mt-1 text-sm text-body">{line}</p>}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <OfferButtons lead={lead} product={product} stacked />
        </div>
      </section>
    );
  }

  return (
    <section
      id={id}
      data-band={7}
      aria-labelledby={headingId}
      className="border-y border-line bg-paper-2 py-12 text-center md:py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[45rem] px-4 md:px-8">
        <p className="font-mono text-xs uppercase tracking-[0.04em] text-caption">{label}</p>
        <h2 id={headingId} className="mt-3 font-display text-2xl font-medium tracking-tight text-ink lg:text-4xl">
          {title}
        </h2>
        {line && <div className="mx-auto mt-4 max-w-[64ch] text-base text-body md:text-lg">{line}</div>}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <OfferButtons lead={lead} product={product} stacked />
        </div>
        {tertiary && (
          <p className="mt-5">
            <OfferLinkEl link={tertiary} className="ledger-link inline-flex min-h-11 items-center text-base font-semibold">
              {tertiary.label} &gt;
            </OfferLinkEl>
          </p>
        )}
      </div>
      {related && related.length > 0 && (
        <div className="mx-auto mt-10 max-w-[75rem] border-t border-line px-4 pt-6 md:px-8">
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
            <span className="font-mono text-xs uppercase tracking-[0.04em] text-caption">{relatedLabel}</span>
            {related.map((r) => (
              <OfferLinkEl
                key={r.to + r.label}
                link={r}
                className="-my-1.5 inline-flex min-h-11 items-center text-ink underline decoration-line-strong decoration-1 underline-offset-[3px] hover:text-brand hover:decoration-2"
              >
                {r.label}
              </OfferLinkEl>
            ))}
          </p>
        </div>
      )}
    </section>
  );
}
