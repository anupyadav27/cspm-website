import { createFileRoute } from "@tanstack/react-router";
import { ProductPageTemplate } from "@/components/site/ProductPageTemplate";
import { platformPages } from "@/data/platform-pages";
import { seo } from "@/lib/seo";

/** AI Security (AI-SPM) overview. Sub-pages: inventory, ai-in-saas, self-hosted, agents. */
const data = platformPages["ai-spm"];

export const Route = createFileRoute("/platform/ai-spm/")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { platformPages } = await import("@/data/platform-pages");
    const data = platformPages["ai-spm"];
    return {
      seo: {
        title: `${data.label} | Onam Security`,
        description: data.metaDescription ?? data.sub,
        path: "/platform/ai-spm",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <ProductPageTemplate data={data} />,
});
