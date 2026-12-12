import { createFileRoute } from "@tanstack/react-router";
import { CloudSolutionTemplate } from "@/components/site/CloudSolutionTemplate";
import { kubernetesData } from "@/data/solutions-clouds";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/solutions/kubernetes")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { kubernetesData } = await import("@/data/solutions-clouds");
    return {
      seo: {
        title: "Kubernetes & EKS Security Posture Management | Onam",
        description: kubernetesData.metaDescription ?? kubernetesData.sub,
        path: "/solutions/kubernetes",
        image: "/og/solutions-kubernetes.png",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <CloudSolutionTemplate data={kubernetesData} />,
});
