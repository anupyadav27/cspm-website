import { cn } from "@/lib/utils";

// Field Ledger status set (BRAND-IDENTITY-DIRECTION.md section 5.1). Colour is never the only
// signal (WCAG 1.4.1): every status shows its word and a drawn glyph. Square corners, no pill.
// Glyphs follow the field-mark grammar: 0/45/90 degree lines and true circles, 1.5 px stroke.
export type Status = "critical" | "high" | "medium" | "low" | "pass";

const WORD: Record<Status, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
  pass: "Fixed",
};

const LIGHT: Record<Status, string> = {
  critical: "text-critical bg-critical-tint",
  high: "text-high bg-high-tint",
  medium: "text-medium bg-medium-tint",
  low: "text-low bg-low-tint",
  pass: "text-pass bg-pass-tint",
};

const DARK: Record<Status, string> = {
  critical: "text-critical-on-dark bg-night-2",
  high: "text-high-on-dark bg-night-2",
  medium: "text-medium-on-dark bg-night-2",
  low: "text-low-on-dark bg-night-2",
  pass: "text-pass-on-dark bg-night-2",
};

export function StatusGlyph({ status, size = 12 }: { status: Status; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 12 12", "aria-hidden": true as const, className: "shrink-0" };
  switch (status) {
    case "critical": // filled diamond
      return <svg {...common}><path d="M6 0.75 11.25 6 6 11.25 0.75 6Z" fill="currentColor" /></svg>;
    case "high": // filled triangle
      return <svg {...common}><path d="M6 1 11.5 11H0.5Z" fill="currentColor" /></svg>;
    case "medium": // half-filled circle
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="4.75" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6 1.25a4.75 4.75 0 0 1 0 9.5Z" fill="currentColor" />
        </svg>
      );
    case "low": // hollow circle
      return <svg {...common}><circle cx="6" cy="6" r="4.75" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>;
    case "pass": // tick in a square
      return (
        <svg {...common}>
          <rect x="0.75" y="0.75" width="10.5" height="10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M3 6.25 5.1 8.25 9 3.75" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" />
        </svg>
      );
  }
}

/** A status tag: glyph + word, square-cornered. `tone="night"` for dark bands. */
export function StatusMark({
  status,
  label,
  tone = "paper",
  className,
}: {
  status: Status;
  label?: string;
  tone?: "paper" | "night";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 font-mono text-xs uppercase tracking-[.04em]",
        tone === "night" ? DARK[status] : LIGHT[status],
        className,
      )}
    >
      <StatusGlyph status={status} />
      {label ?? WORD[status]}
    </span>
  );
}
