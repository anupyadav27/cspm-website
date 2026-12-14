import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredTarget } from "@/data/retired-pages";

/**
 * The former product design page is removed (owner copy rule, 13 Dec 2026: no architecture pages). It 301s to the
 * product page, /agentic-soc, not to an /agentic-soc/architecture page. See src/data/retired-pages.ts.
 */
export const Route = createFileRoute("/onam-ai/architecture")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: retiredTarget(location.pathname) ?? "/agentic-soc", statusCode: 301 });
  },
});
