import { createFileRoute } from "@tanstack/react-router";
import { ProductPageTemplate } from "@/components/site/ProductPageTemplate";
import { CodeSecuritySubPageExtra } from "@/components/site/CodeSecurityExtra";
import { codeSecuritySubPages } from "@/data/code-security-pages";
import { seo } from "@/lib/seo";

const page = codeSecuritySubPages["sca-sbom"];

export const Route = createFileRoute("/platform/code-security/sca-sbom")({
  // Phase 9A: the loader loads the page data for this route only and hands the head its
  // fields, so the data module stays out of the client entry chunk.
  loader: async () => {
    const { codeSecuritySubPages } = await import("@/data/code-security-pages");
    const page = codeSecuritySubPages["sca-sbom"];
    return {
      seo: {
        title: page.title,
        description: page.data.metaDescription ?? page.data.sub,
        path: "/platform/code-security/sca-sbom",
      },
    };
  },
  head: ({ loaderData }) => seo(loaderData!.seo),
  component: () => (
    <ProductPageTemplate
      data={page.data}
      extra={
        <CodeSecuritySubPageExtra
          diagram={page.diagram}
          illustration={page.illustration}
          docsHref={page.docsHref}
          label={page.data.label}
        />
      }
    />
  ),
});
