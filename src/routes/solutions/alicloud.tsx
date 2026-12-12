import { createFileRoute } from "@tanstack/react-router";
import { CloudSolutionTemplate } from "@/components/site/CloudSolutionTemplate";
import { alicloudData } from "@/data/solutions-clouds";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/solutions/alicloud")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { alicloudData } = await import("@/data/solutions-clouds");
    return {
      seo: {
        title: "Alibaba Cloud CSPM: Security Posture Management | Onam",
        description: alicloudData.metaDescription ?? alicloudData.sub,
        path: "/solutions/alicloud",
        image: "/og/solutions-alicloud.png",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <CloudSolutionTemplate data={alicloudData} />,
});
