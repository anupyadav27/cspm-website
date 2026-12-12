import { createFileRoute } from "@tanstack/react-router";
import { CloudSolutionTemplate } from "@/components/site/CloudSolutionTemplate";
import { ociData } from "@/data/solutions-clouds";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/solutions/oci")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { ociData } = await import("@/data/solutions-clouds");
    return {
      seo: {
        title: "OCI CSPM: Oracle Cloud Security Posture Management | Onam",
        description: ociData.metaDescription ?? ociData.sub,
        path: "/solutions/oci",
        image: "/og/solutions-oci.png",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <CloudSolutionTemplate data={ociData} />,
});
