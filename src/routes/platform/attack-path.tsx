import { createFileRoute } from "@tanstack/react-router";
import { ProductPageTemplate } from "@/components/site/ProductPageTemplate";
import { platformPages } from "@/data/platform-pages";
import { seo } from "@/lib/seo";

const data = platformPages["attack-path"];

export const Route = createFileRoute("/platform/attack-path")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { platformPages } = await import("@/data/platform-pages");
    const data = platformPages["attack-path"];
    return {
      seo: {
        title: "Attack Path Analysis & Management for Cloud | Onam Security",
        description: data.metaDescription ?? data.sub,
        path: "/platform/attack-path",
        image: "/og/platform-attack-path.png",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <ProductPageTemplate
      data={data}
      video="attackPath"
      short={{ video: "chokePoint", title: "What is a choke point, and why fix it first?" }}
    />,
});
