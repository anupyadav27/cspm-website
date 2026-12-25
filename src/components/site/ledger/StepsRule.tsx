/**
 * StepsRule: band type 4, numbered steps on a single rule (phase 2 SPEC 1.3). `<ol>`; horizontal at 1024 and above
 * for 3 to 5 steps (8 px square nodes on a 1.5 px rule), vertical below and for more than 5 steps.
 */
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Static class names so Tailwind sees them. */
const COLS: Record<number, string> = { 3: "lg:grid-cols-3", 4: "lg:grid-cols-4", 5: "lg:grid-cols-5" };

export function StepsRule({
  steps,
  onNight,
}: {
  steps: { title: ReactNode; body?: ReactNode }[];
  onNight?: boolean;
}) {
  const horizontal = steps.length >= 3 && steps.length <= 5;
  const rule = onNight ? "bg-night-line" : "bg-line-strong";
  return (
    <ol className={cn("relative", horizontal && "lg:grid lg:gap-6", horizontal && COLS[steps.length])}>
      {steps.map((s, i) => (
        <li key={i} className={cn("relative pb-8 pl-10 last:pb-0", horizontal && "lg:pb-0 lg:pl-0")}>
          {/* vertical rule and node (below 1024, or more than 5 steps) */}
          <span aria-hidden className={cn("absolute left-[3px] top-2 h-full w-[1.5px]", rule, horizontal && "lg:hidden", i === steps.length - 1 && "hidden")} />
          <span aria-hidden className={cn("absolute left-0 top-1.5 h-2 w-2", onNight ? "bg-brand-on-dark" : "bg-brand", horizontal && "lg:hidden")} />
          {horizontal && (
            <span aria-hidden className="relative mb-4 hidden h-2 lg:block">
              <span className={cn("absolute left-0 right-[-1.5rem] top-[3px] h-[1.5px]", rule, i === steps.length - 1 && "right-0")} />
              <span className={cn("absolute left-0 top-0 h-2 w-2", onNight ? "bg-brand-on-dark" : "bg-brand")} />
            </span>
          )}
          <p
            className={cn(
              "font-sans tabular-nums text-xs",
              onNight ? "text-on-night-muted" : "text-caption",
            )}
          >
            {String(i + 1).padStart(2, "0")}
          </p>
          <h3 className={cn("mt-1 text-lg font-semibold", onNight ? "text-white" : "text-ink")}>{s.title}</h3>
          {s.body && <div className={cn("mt-2 text-base", onNight ? "text-on-night-muted" : "text-body")}>{s.body}</div>}
        </li>
      ))}
    </ol>
  );
}
