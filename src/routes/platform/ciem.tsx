import { createFileRoute } from "@tanstack/react-router";
import { ProductPageTemplate } from "@/components/site/ProductPageTemplate";
import { CiemExtra } from "@/components/site/CiemExtra";
import { platformPages } from "@/data/platform-pages";
import { seo } from "@/lib/seo";

const data = platformPages["ciem"];

export const Route = createFileRoute("/platform/ciem")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { platformPages } = await import("@/data/platform-pages");
    const data = platformPages["ciem"];
    return {
      seo: {
        title: `${data.label}: Cloud Identity & Entitlement Management | Onam Security`,
        description: data.metaDescription ?? data.sub,
        path: "/platform/ciem",
        image: "/og/platform-ciem.png",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => <ProductPageTemplate data={data} video="ciem" extra={<CiemExtra />} />,
});
