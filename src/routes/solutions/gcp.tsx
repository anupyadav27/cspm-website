import { createFileRoute } from "@tanstack/react-router";
import { CloudSolutionTemplate } from "@/components/site/CloudSolutionTemplate";
import { gcpData } from "@/data/solutions-clouds";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/solutions/gcp")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { gcpData } = await import("@/data/solutions-clouds");
    return {
      seo: {
        title: "Google Cloud (GCP) Security Posture Management | Onam",
        description: gcpData.metaDescription ?? gcpData.sub,
        path: "/solutions/gcp",
        image: "/og/solutions-gcp.png",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <CloudSolutionTemplate data={gcpData} />,
});
