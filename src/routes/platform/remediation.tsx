import { createFileRoute } from "@tanstack/react-router";
import { ProductPageTemplate } from "@/components/site/ProductPageTemplate";
import { platformPages } from "@/data/platform-pages";
import { seo } from "@/lib/seo";

const data = platformPages["remediation"];

export const Route = createFileRoute("/platform/remediation")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { platformPages } = await import("@/data/platform-pages");
    const data = platformPages["remediation"];
    return {
      seo: {
        title: "Remediation and AI fix prompts | Onam Security",
        description: data.metaDescription ?? data.sub,
        path: "/platform/remediation",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <ProductPageTemplate data={data} />,
});
