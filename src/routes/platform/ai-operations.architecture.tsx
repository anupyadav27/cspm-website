import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredTarget } from "@/data/retired-pages";

/** Onam AIOps design page, removed; 301s to /agentic-soc. Retired 17 Nov 2026; see src/data/retired-pages.ts. */
export const Route = createFileRoute("/platform/ai-operations/architecture")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: retiredTarget(location.pathname) ?? "/platform", statusCode: 301 });
  },
});
