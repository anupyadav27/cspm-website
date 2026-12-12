import { cn } from "@/lib/utils";
import { forwardRef, type HTMLAttributes } from "react";

// Field Ledger: a white box with a 1 px rule and 2 px corners; no shadow, no hover lift.
// The export name is kept for existing imports; phase 2 replaces it with the ledger row.
export const GlassCard = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement> & { hover?: boolean; gradientBorder?: boolean }
>(({ className, hover = true, gradientBorder: _gradientBorder = false, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "bg-white border border-line rounded-sm p-6",
        hover && "transition-colors hover:border-line-strong",
        className,
      )}
      {...props}
    />
  );
});
GlassCard.displayName = "GlassCard";
