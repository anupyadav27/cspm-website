import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// `text-h1-sm` is a Field Ledger font-size token (styles.css, phase 2 SPEC 8.3). Without this, tailwind-merge
// reads it as a text colour and drops it whenever a colour class such as `text-ink` follows.
const twMerge = extendTailwindMerge({
  extend: { classGroups: { "font-size": [{ text: ["h1-sm"] }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
