import { createFileRoute } from "@tanstack/react-router";
import { CloudSolutionTemplate } from "@/components/site/CloudSolutionTemplate";
import { ibmData } from "@/data/solutions-clouds";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/solutions/ibm")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { ibmData } = await import("@/data/solutions-clouds");
    return {
      seo: {
        title: "IBM Cloud Security: Network & Posture Management (CSPM) | Onam",
        description: ibmData.metaDescription ?? ibmData.sub,
        path: "/solutions/ibm",
        image: "/og/solutions-ibm.png",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <CloudSolutionTemplate data={ibmData} />,
});
