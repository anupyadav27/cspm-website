/**
 * ScrollRegion: a scrollable area keyboard users can reach (phase 2 SPEC section 7.1; rebuild plan B3; review 04 H3).
 *
 * A table or diagram in an `overflow-x-auto` wrapper scrolls with a mouse or a finger, but a keyboard user can only
 * scroll it if the wrapper itself takes focus (axe `scrollable-region-focusable`, WCAG 2.1.1). So every scroller is
 * `role="region"`, `tabIndex={0}` and carries a label naming its content; arrow keys then scroll it natively.
 *
 * While the content overflows (watched with a ResizeObserver), the right edge shows a 1 px rule and a caption line
 * "Scroll for more ->" (aria-hidden) sits under the box. No gradient or shadow edge (tell T3).
 *
 * `scrollRegion(label)` returns the same attributes for an element that cannot be wrapped (a `<pre>`, a `role="img"`
 * mockup); the focus ring for both comes from `[data-scroll-region]:focus-visible` in styles.css.
 */
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function scrollRegion(label: string) {
  return { role: "region", "aria-label": label, tabIndex: 0, "data-scroll-region": "" } as const;
}

export function ScrollRegion({
  label,
  axis = "x",
  className,
  children,
}: {
  /** What the content is, e.g. "Plan comparison". Required: an unnamed region is noise. */
  label: string;
  axis?: "x" | "y";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const measure = () =>
      setOverflows(
        axis === "x" ? el.scrollWidth > el.clientWidth + 1 : el.scrollHeight > el.clientHeight + 1,
      );
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, [axis]);

  // One block (not a fragment) so a grid parent still sees one item; margins on the region collapse through it.
  return (
    <div className="min-w-0">
      <div
        ref={ref}
        {...scrollRegion(label)}
        className={cn(
          axis === "x" ? "overflow-x-auto" : "overflow-y-auto",
          overflows && axis === "x" && "border-r border-r-line-strong",
          className,
        )}
      >
        {children}
      </div>
      {overflows && axis === "x" && (
        <p
          aria-hidden="true"
          className="mt-2 text-right font-sans tabular-nums text-xs text-caption"
        >
          Scroll for more -&gt;
        </p>
      )}
    </div>
  );
}
