import { createFileRoute } from "@tanstack/react-router";
import { ProductPageTemplate } from "@/components/site/ProductPageTemplate";
import { platformPages } from "@/data/platform-pages";
import { seo } from "@/lib/seo";

const data = platformPages["ai-code-fix"];

export const Route = createFileRoute("/platform/ai-code-fix")({
  head: () =>
    seo({
      title: "AI code fix by prompt | Onam Security",
      description: data.metaDescription ?? data.sub,
      path: "/platform/ai-code-fix",
    }),
  component: () => <ProductPageTemplate data={data} video="codeSecurity" />,
});
