import { createFileRoute } from "@tanstack/react-router";
import { CloudSolutionTemplate } from "@/components/site/CloudSolutionTemplate";
import { azureData } from "@/data/solutions-clouds";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/solutions/azure")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { azureData } = await import("@/data/solutions-clouds");
    return {
      seo: {
        title: "Azure CSPM: Cloud Security Posture Management for Azure | Onam",
        description: azureData.metaDescription ?? azureData.sub,
        path: "/solutions/azure",
        image: "/og/solutions-azure.png",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <CloudSolutionTemplate data={azureData} />,
});
