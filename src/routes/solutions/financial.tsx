import { createFileRoute } from "@tanstack/react-router";
import { IndustrySolutionTemplate } from "@/components/site/IndustrySolutionTemplate";
import { financialData } from "@/data/solutions-industries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/solutions/financial")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { financialData } = await import("@/data/solutions-industries");
    return {
      seo: {
        title: "Cloud Security for Financial Services: PCI-DSS & RBI Evidence | Onam",
        description: financialData.metaDescription ?? financialData.sub,
        path: "/solutions/financial",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <IndustrySolutionTemplate data={financialData} />,
});
