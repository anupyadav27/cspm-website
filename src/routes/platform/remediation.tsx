import { createFileRoute } from "@tanstack/react-router";
import { ProductPageTemplate } from "@/components/site/ProductPageTemplate";
import { platformPages } from "@/data/platform-pages";
import { seo } from "@/lib/seo";

const data = platformPages["remediation"];

export const Route = createFileRoute("/platform/remediation")({
  head: () =>
    seo({
      title: "Remediation and AI fix prompts | Onam Security",
      description: data.metaDescription ?? data.sub,
      path: "/platform/remediation",
    }),
  component: () => <ProductPageTemplate data={data} />,
});
