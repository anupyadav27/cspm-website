/**
 * SectionHeader: shim over the Field Ledger BandHeading (phase 2 SPEC 1.2), kept until phases 3 to 5 stop importing
 * it. `eyebrow` becomes the mono rail label above the heading; `gradientWords` is ignored; `align="center"` renders
 * left-aligned and warns in development.
 */
import { BandHeading } from "./ledger/BandHeading";

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  align,
  light,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
  light?: boolean;
  gradientWords?: string;
}) {
  if (align === "center" && import.meta.env?.DEV) {
    console.warn(`SectionHeader: align="center" is retired (phase 2 SPEC 1.2); rendering left. Title: ${title}`);
  }
  return (
    <div>
      {eyebrow && (
        <p className={`mb-2 font-mono text-xs uppercase tracking-[0.04em] ${light ? "text-on-night-muted" : "text-caption"}`}>
          {eyebrow}
        </p>
      )}
      <BandHeading title={title} lead={subtitle} onNight={light} />
    </div>
  );
}
