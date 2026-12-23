/**
 * RuledFaq: FAQ as a ruled list (band type 6, phase 2 SPEC section 4). Replaces ComicFaq and the rounded
 * `<details>` cards of blocks/FaqList, so the site has one FAQ look.
 *
 * - Data and schema: `faqs` keeps today's `{ q, a }` shape. With `schema` (default), the FAQPage JSON-LD is built by
 *   `faqJsonLd()` from the same array that renders the list, so schema text equals visible text. Use
 *   `schema={false}` where the page already emits FAQPage (learn heads, Prose `:::faq`, compare until phase 8B).
 * - Every question and answer is in the server HTML. Closed answers use `hidden="until-found"`, so find-in-page
 *   opens them. No truncation.
 * - Markup is the APG accordion: `<h3><button aria-expanded aria-controls>` then a labelled region. Up, Down, Home
 *   and End move between questions. "Expand all" appears from 6 items.
 * - `bare` renders the list without its own band (for Prose blocks and article bodies).
 */
import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import { faqJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";
import { MinusGlyph, PlusGlyph } from "@/components/site/icons";
import { Band, type Ground } from "./Band";

export type FaqItem = { q: string; a: ReactNode };

function AnswerRegion({
  id,
  labelledBy,
  open,
  onFound,
  children,
}: {
  id: string;
  labelledBy: string;
  open: boolean;
  onFound: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener("beforematch", onFound);
    return () => el.removeEventListener("beforematch", onFound);
  }, [onFound]);
  // `hidden="until-found"` keeps closed answers searchable (find-in-page opens them via `beforematch`). React 19
  // renders `hidden` as a boolean, so the server HTML carries `hidden=""` (text still in the HTML) and the value is
  // upgraded to "until-found" after hydration and on every close.
  useEffect(() => {
    const el = ref.current;
    if (el && !open) el.setAttribute("hidden", "until-found");
  }, [open]);
  const hiddenProp = open ? {} : { hidden: true };
  return (
    <div
      ref={ref}
      id={id}
      role="region"
      aria-labelledby={labelledBy}
      data-faq-answer=""
      {...hiddenProp}
      className="max-w-[68ch] pb-6 text-base text-body [&_p]:mb-3 [&_p:last-child]:mb-0"
    >
      {children}
    </div>
  );
}

export function FaqRows({
  faqs,
  numbered,
  allOpen,
  onNight,
}: {
  faqs: FaqItem[];
  numbered?: boolean;
  allOpen?: boolean;
  onNight?: boolean;
}) {
  const base = useId();
  const [open, setOpen] = useState<boolean[]>(() => faqs.map((_, i) => !!allOpen || i === 0));
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const everyOpen = open.every(Boolean);

  const toggle = (i: number) => setOpen((o) => o.map((v, j) => (j === i ? !v : v)));
  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = faqs.length - 1;
    const to =
      e.key === "ArrowDown" ? Math.min(i + 1, last)
      : e.key === "ArrowUp" ? Math.max(i - 1, 0)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : -1;
    if (to < 0) return;
    e.preventDefault();
    buttons.current[to]?.focus();
  };

  return (
    <div>
      {faqs.length >= 6 && (
        <div className="mb-3 flex justify-end">
          <button
            type="button"
            onClick={() => setOpen(faqs.map(() => !everyOpen))}
            className={cn(
              "min-h-11 px-2 text-sm font-semibold underline decoration-1 underline-offset-[3px] hover:decoration-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand",
              onNight ? "text-brand-on-dark" : "text-brand",
            )}
          >
            {everyOpen ? "Collapse all" : "Expand all"}
          </button>
        </div>
      )}
      <ul className={cn("border-t", onNight ? "border-night-line" : "border-line")}>
        {faqs.map((f, i) => {
          const qId = `${base}-q${i}`;
          const aId = `${base}-a${i}`;
          const isOpen = open[i];
          return (
            <li
              key={qId}
              className={cn(
                "border-b border-l-2 pl-4",
                onNight ? "border-b-night-line" : "border-b-line",
                isOpen ? "border-l-brand" : "border-l-transparent",
              )}
            >
              <h3 className="m-0">
                <button
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  id={qId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={aId}
                  onClick={() => toggle(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={cn(
                    "group flex min-h-12 w-full items-start justify-between gap-4 py-4 text-left text-lg font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand",
                    onNight ? "text-white" : "text-ink",
                  )}
                >
                  <span className="group-hover:text-brand group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[3px]">
                    {numbered && (
                      <span className="mr-3 font-sans tabular-nums text-xs text-caption">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    )}
                    {f.q}
                  </span>
                  {isOpen ? (
                    <MinusGlyph aria-hidden className="mt-1 h-5 w-5 shrink-0" />
                  ) : (
                    <PlusGlyph aria-hidden className="mt-1 h-5 w-5 shrink-0" />
                  )}
                </button>
              </h3>
              <AnswerRegion id={aId} labelledBy={qId} open={isOpen} onFound={() => setOpen((o) => o.map((v, j) => (j === i ? true : v)))}>
                {typeof f.a === "string" ? <p>{f.a}</p> : f.a}
              </AnswerRegion>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function RuledFaq({
  faqs,
  title = "Questions we get a lot",
  number,
  label = "FAQ",
  schema = true,
  numbered,
  allOpen,
  ground = "paper",
  id = "faq",
}: {
  faqs: FaqItem[];
  title?: string;
  number?: string;
  label?: string;
  schema?: boolean;
  numbered?: boolean;
  allOpen?: boolean;
  ground?: Ground;
  id?: string;
}) {
  if (!faqs.length) return null;
  const stringFaqs = faqs.filter((f): f is { q: string; a: string } => typeof f.a === "string");
  return (
    <Band type={6} id={id} ground={ground} number={number} label={label} title={title}>
      {schema && stringFaqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(stringFaqs)) }}
        />
      )}
      <FaqRows faqs={faqs} numbered={numbered} allOpen={allOpen} onNight={ground === "night"} />
    </Band>
  );
}
