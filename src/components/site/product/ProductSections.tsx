import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "@/components/site/icons";
import type { ProductSections } from "@/data/product-sections.types";
import type { ProductScreen } from "@/data/product-screens";
import { Band } from "@/components/site/ledger/Band";

/**
 * "What you get" for product pages (How it works lives in HowItWorksStepper.tsx).
 *
 * Phase 2 round 2: numbered ledger rows (band type 2): number, title, one sentence and its tags as text.
 * The real console capture sits wide underneath and scrolls slowly like a live screen while in view.
 */

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

const playState = (play: boolean) => (play ? "running" : "paused");

function LiveScreen({
  label,
  screen,
  play,
}: {
  label: string;
  screen: ProductScreen;
  play: boolean;
}) {
  const big = screen.src.replace(/\.webp$/, "@2x.webp");
  return (
    <figure className="mx-auto mt-16 max-w-6xl">
      <div className="overflow-hidden rounded-sm bg-white ring-1 ring-line">
        <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden />
          <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden />
          <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden />
          <span className="ml-2 truncate text-xs font-semibold text-body">
            Onam console · {label}
          </span>
          <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-pass-tint px-2 py-0.5 text-xs font-semibold text-pass">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="absolute inline-flex h-full w-full animate-ping rounded-sm bg-pass opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-pass" />
            </span>
            Real capture
          </span>
        </div>
        <div className="relative overflow-hidden sm:h-[420px] lg:h-[520px]">
          <img
            src={screen.src}
            srcSet={`${screen.src} 1x, ${big} 2x`}
            width={screen.width}
            height={screen.height}
            alt={screen.alt}
            loading="lazy"
            decoding="async"
            className="wyg-pan block h-auto w-full"
            style={{ animationPlayState: playState(play) }}
          />
        </div>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-sm leading-relaxed text-caption">
        <span>{screen.caption}</span>
        <a
          href={big}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-6 items-center gap-1 font-semibold text-brand-hover hover:text-brand-hover"
        >
          Open full size <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </a>
      </figcaption>
    </figure>
  );
}

export function WhatYouGetGrid({
  label,
  sections,
  screen,
}: {
  label: string;
  sections: ProductSections;
  screen?: ProductScreen;
}) {
  const [ref, play] = useInView<HTMLDivElement>();
  // Phase 2 round 2 (creative director C7, C11): numbered ledger rows (SPEC 1, band type 2) replace the 3 by 2
  // grid of icon cards. Same titles, sentences and tags, as text.
  return (
    <Band
      type={2}
      id="what-you-get"
      ground="paper2"
      label="What you get"
      title={sections.outcomesHeading}
    >
      <div ref={ref}>
        <ol className="border-t border-line">
          {sections.outcomes.map((o, i) => (
            <li
              key={o.title}
              className="grid gap-1 border-b border-line py-5 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,2fr)] md:gap-6"
            >
              <span
                className="font-mono text-xs uppercase tracking-[0.04em] text-caption"
                aria-hidden
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="text-lg font-semibold text-ink">{o.title}</h3>
              <div>
                <p className="text-base text-body">{o.body}</p>
                {o.chips?.length ? (
                  <p className="mt-2 font-mono text-xs uppercase tracking-[0.04em] text-caption">
                    Includes: {o.chips.join(", ")}.
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
        {screen && <LiveScreen label={label} screen={screen} play={play} />}
      </div>
    </Band>
  );
}
