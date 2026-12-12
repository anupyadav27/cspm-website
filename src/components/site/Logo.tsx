import { createElement } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

// Onam compass dial: one needle, north half solid, south half outlined (Field Ledger, approved 12 Dec 2026).
// Three candidate drawings live below; the owner picks one at the local review.
// To swap the mark on the site, change ACTIVE_MARK to "dial", "bearing" or "plate" (one line).
// Favicons follow with: sh marketing/onam-assets/website-redesign-2026-12/reviews/phase0/logo/gen/swap.sh <id>
// This mark is the company's mark only. Never use it as the AI assistant's avatar.
export type MarkId = "dial" | "bearing" | "plate";
export const ACTIVE_MARK: MarkId = "dial";

const TEAL = "#0B5C63";
const TEAL_ON_NIGHT = "#7CC7C4";
const PAPER = "#F6F4EF";
const NIGHT = "#121516";
const INK = "#16191A";

type Tone = "paper" | "night";
type MarkEl = [
  tag: "circle" | "line" | "polygon" | "rect",
  id: string,
  attrs: Record<string, string>,
];

// <generated-marks> by marketing/onam-assets/website-redesign-2026-12/reviews/phase0/logo/gen/gen.py.
// Do not edit by hand. "M" = mark colour, "G" = ground colour.
const MARKS: Record<MarkId, { regular: MarkEl[]; small: MarkEl[] }> = {
  dial: {
    regular: [
      [
        "circle",
        "dial-ring",
        { cx: "16", cy: "16", r: "13", fill: "none", stroke: "M", "stroke-width": "2" },
      ],
      [
        "line",
        "tick-e",
        { x1: "29", y1: "16", x2: "26", y2: "16", stroke: "M", "stroke-width": "2" },
      ],
      [
        "line",
        "tick-w",
        { x1: "3", y1: "16", x2: "6", y2: "16", stroke: "M", "stroke-width": "2" },
      ],
      [
        "polygon",
        "needle",
        { points: "16,7.25 20,16 16,24.75 12,16", fill: "none", stroke: "M", "stroke-width": "2" },
      ],
      ["polygon", "needle-north", { points: "16,7.25 20,16 12,16", fill: "M" }],
    ],
    small: [
      [
        "circle",
        "dial-ring",
        { cx: "16", cy: "16", r: "12.5", fill: "none", stroke: "M", "stroke-width": "3" },
      ],
      [
        "line",
        "tick-e",
        { x1: "28.5", y1: "16", x2: "27.5", y2: "16", stroke: "M", "stroke-width": "3" },
      ],
      [
        "line",
        "tick-w",
        { x1: "3.5", y1: "16", x2: "4.5", y2: "16", stroke: "M", "stroke-width": "3" },
      ],
      [
        "polygon",
        "needle",
        {
          points: "16,8.5 20.5,16 16,23.5 11.5,16",
          fill: "none",
          stroke: "M",
          "stroke-width": "3",
        },
      ],
      ["polygon", "needle-north", { points: "16,8.5 20.5,16 11.5,16", fill: "M" }],
    ],
  },
  bearing: {
    regular: [
      [
        "circle",
        "dial-ring",
        { cx: "16", cy: "16", r: "13", fill: "none", stroke: "M", "stroke-width": "2" },
      ],
      [
        "line",
        "index-mark",
        { x1: "16", y1: "3", x2: "16", y2: "5.5", stroke: "M", "stroke-width": "2" },
      ],
      [
        "polygon",
        "needle",
        {
          points: "19.44,7.69 19.7,17.53 12.56,24.31 12.3,14.47",
          fill: "none",
          stroke: "M",
          "stroke-width": "2",
        },
      ],
      ["polygon", "needle-north", { points: "19.44,7.69 19.7,17.53 12.3,14.47", fill: "M" }],
    ],
    small: [
      [
        "circle",
        "dial-ring",
        { cx: "16", cy: "16", r: "12.5", fill: "none", stroke: "M", "stroke-width": "3" },
      ],
      [
        "line",
        "index-mark",
        { x1: "16", y1: "3.5", x2: "16", y2: "4.5", stroke: "M", "stroke-width": "3" },
      ],
      [
        "polygon",
        "needle",
        {
          points: "18.87,9.07 20.16,17.72 13.13,22.93 11.84,14.28",
          fill: "none",
          stroke: "M",
          "stroke-width": "3",
        },
      ],
      ["polygon", "needle-north", { points: "18.87,9.07 20.16,17.72 11.84,14.28", fill: "M" }],
    ],
  },
  plate: {
    regular: [
      [
        "rect",
        "housing",
        {
          x: "2",
          y: "2",
          width: "28",
          height: "28",
          fill: "none",
          stroke: "M",
          "stroke-width": "2",
        },
      ],
      [
        "circle",
        "dial-ring",
        { cx: "16", cy: "16", r: "8.5", fill: "none", stroke: "M", "stroke-width": "2" },
      ],
      [
        "polygon",
        "needle",
        { points: "16,6.5 20,16 16,25.5 12,16", fill: "none", stroke: "M", "stroke-width": "2" },
      ],
      ["polygon", "needle-north", { points: "16,6.5 20,16 12,16", fill: "M" }],
    ],
    small: [
      ["rect", "housing", { x: "0", y: "0", width: "32", height: "32", fill: "M" }],
      [
        "polygon",
        "needle",
        {
          points: "16,4.5 21.5,16 16,27.5 10.5,16",
          fill: "none",
          stroke: "G",
          "stroke-width": "3",
        },
      ],
      ["polygon", "needle-north", { points: "16,4.5 21.5,16 10.5,16", fill: "G" }],
    ],
  },
};
// </generated-marks>

const SMALL_BELOW = 20; // px: under this the heavier "small" drawing is used

export function CompassMark({
  size = 18,
  className,
  tone = "paper",
  mark = ACTIVE_MARK,
}: {
  size?: number;
  className?: string;
  tone?: Tone;
  mark?: MarkId;
}) {
  const colour = tone === "night" ? TEAL_ON_NIGHT : TEAL;
  const ground = tone === "night" ? NIGHT : PAPER;
  const els = MARKS[mark][size < SMALL_BELOW ? "small" : "regular"];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      className={className}
      aria-hidden
      focusable="false"
    >
      {els.map(([tag, id, attrs]) => {
        const props: Record<string, string> = { key: id };
        for (const [k, v] of Object.entries(attrs)) {
          const name = k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
          props[name] = v === "M" ? colour : v === "G" ? ground : v;
        }
        if (attrs.stroke && tag !== "circle") {
          props.strokeLinecap = "square";
          props.strokeLinejoin = "miter";
          props.strokeMiterlimit = "10";
        }
        return createElement(tag, props);
      })}
    </svg>
  );
}

export function Logo({
  className,
  stacked = false,
  size = "md",
  tone = "paper",
}: {
  className?: string;
  stacked?: boolean;
  size?: "sm" | "md" | "lg";
  tone?: Tone;
}) {
  const wordSize = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-xl";
  const mark = size === "lg" ? 28 : size === "sm" ? 20 : 24;

  // Wordmark is "Onam" (owner decision 2026-10-07), set in the display face (Field Ledger: Newsreader 600).
  // Since 17 Nov 2026 Onam sells Onam Security, with Onam AI; the company stays Onam Security, Inc.
  return (
    <Link to="/" aria-label="Onam home" className={cn("inline-flex items-center group", className)}>
      <div className={cn("flex", stacked ? "flex-col items-start gap-1" : "items-center gap-2")}>
        <CompassMark size={mark} tone={tone} />
        <span
          className={cn("font-display font-semibold leading-none tracking-[-0.005em]", wordSize)}
          style={{ color: tone === "night" ? PAPER : INK }}
        >
          Onam
        </span>
      </div>
    </Link>
  );
}
