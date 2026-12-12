/**
 * Skip link (C-3, phase 2 SPEC 8.1): the first focusable element on every page. Hidden until focused, then shown
 * 8 px from the top-left above the header. Following it moves focus to `<main id="main" tabIndex={-1}>`
 * (SiteLayout), so keyboard users do not tab through the header and its menus on every page.
 */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:rounded-sm focus:bg-paper focus:px-4 focus:py-3 focus:text-base focus:font-semibold focus:text-ink focus:outline focus:outline-2 focus:outline-brand"
    >
      Skip to main content
    </a>
  );
}
