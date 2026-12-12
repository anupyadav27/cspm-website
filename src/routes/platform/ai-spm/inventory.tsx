import { createFileRoute } from "@tanstack/react-router";
import { ProductPageTemplate } from "@/components/site/ProductPageTemplate";
import { platformPages } from "@/data/platform-pages";
import { seo } from "@/lib/seo";

const data = platformPages["ai-spm-inventory"];

export const Route = createFileRoute("/platform/ai-spm/inventory")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { platformPages } = await import("@/data/platform-pages");
    const data = platformPages["ai-spm-inventory"];
    return {
      seo: {
        title: `${data.label}: AI-SPM | Onam Security`,
        description: data.metaDescription ?? data.sub,
        path: "/platform/ai-spm/inventory",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <ProductPageTemplate data={data} />,
});
