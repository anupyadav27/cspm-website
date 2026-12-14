import { createFileRoute, redirect } from "@tanstack/react-router";
import { retiredTarget } from "@/data/retired-pages";

/** Onam AI is now Onam Agentic SOC, at /agentic-soc (Release 2 phase 4). See src/data/retired-pages.ts. */
export const Route = createFileRoute("/onam-ai/")({
  beforeLoad: ({ location }) => {
    throw redirect({ href: retiredTarget(location.pathname) ?? "/agentic-soc", statusCode: 301 });
  },
});
