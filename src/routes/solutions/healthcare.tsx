import { createFileRoute } from "@tanstack/react-router";
import { IndustrySolutionTemplate } from "@/components/site/IndustrySolutionTemplate";
import { healthcareData } from "@/data/solutions-industries";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/solutions/healthcare")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { healthcareData } = await import("@/data/solutions-industries");
    return {
      seo: {
        title: "Cloud Security for Healthcare: HIPAA Compliance | Onam",
        description: healthcareData.metaDescription ?? healthcareData.sub,
        path: "/solutions/healthcare",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <IndustrySolutionTemplate data={healthcareData} />,
});
