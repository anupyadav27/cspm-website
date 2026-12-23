/**
 * BandHeading (phase 2 SPEC 1.2): the H2 (or a hero H1) and its lead. Replaces SectionHeader and SectionHeading in
 * templates. Left-aligned, no eyebrow stack (the label lives in the band rail), no gradient words, no centre option.
 *
 * Sizes are the scale tokens only: H2 28/34 below 1024 and 40/46 above; H1 34/37 at 375, 40/46 at 768, 56/60 at 1280;
 * lead 16/26 at 375 and 18/28 above, max 64 characters per line.
 */
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function BandHeading({
  id,
  as = "h2",
  title,
  lead,
  onNight,
  className,
}: {
  id?: string;
  as?: "h1" | "h2";
  title: ReactNode;
  lead?: ReactNode;
  onNight?: boolean;
  className?: string;
}) {
  const Tag = as;
  return (
    <div className={cn("max-w-4xl", className)}>
      <Tag
        id={id}
        className={cn(
          "font-display font-medium tracking-tight",
          as === "h1"
            ? "text-h1-sm leading-[1.08] md:text-4xl xl:text-6xl xl:leading-[1.08]"
            : "text-2xl lg:text-4xl",
          onNight ? "text-white" : "text-ink",
        )}
      >
        {title}
      </Tag>
      {lead && (
        <div
          className={cn(
            "mt-4 max-w-[70ch] text-base md:text-lg",
            onNight ? "text-on-night-muted" : "text-body",
          )}
        >
          {lead}
        </div>
      )}
    </div>
  );
}
