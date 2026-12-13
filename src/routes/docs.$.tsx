import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { retiredTarget } from "@/data/retired-pages";
import { Prose } from "@/components/site/Prose";
import { BrandButton } from "@/components/site/BrandButton";
import { DOC_SECTIONS, DOC_PRODUCT_LABEL } from "@/data/docs";
import { seo, descriptionFromMarkdown, SITE_URL } from "@/lib/seo";
import { extractHeadings, slugifyHeading, faqJsonLd, hasHero } from "@/components/site/Prose";
import { ChevronRight } from "@/components/site/icons";
import { OfferBand } from "@/components/site/ledger/OfferBand";

export const Route = createFileRoute("/docs/$")({
  loader: async ({ params }) => {
    const slug = params._splat ?? "";
    // Retired product docs (Estate, FinOps, DRM, retired agents) 301 to the closest page.
    const moved = retiredTarget(`/docs/${slug}`);
    if (moved) throw redirect({ href: moved, statusCode: 301 });
    // Loaded per route (phase 9A): keeps this data out of the client entry chunk.
    const { getDocArticle, allDocSlugs } = await import("@/data/docs");
    if (!slug || !allDocSlugs().includes(slug)) throw notFound();
    return { article: getDocArticle(slug) };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Not found | Onam docs" }, { name: "robots", content: "noindex" }] };
    }
    const { article } = loaderData;
    return seo({
      title: `${article.title} | Onam docs`,
      description:
        article.description || descriptionFromMarkdown(article.body) || `${article.title}: Onam documentation.`,
      path: `/docs/${article.slug}`,
    });
  },
  component: DocArticle,
  notFoundComponent: DocNotFound,
});

function DocNotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="font-display font-semibold text-3xl text-ink">Page not found</h1>
      <p className="mt-3 text-body">This documentation page doesn't exist yet.</p>
      <div className="mt-6">
        <BrandButton to="/docs">Back to docs</BrandButton>
      </div>
    </div>
  );
}

function findNeighbors(slug: string) {
  const flat = DOC_SECTIONS.flatMap((s) => s.items);
  const i = flat.findIndex((f) => f.slug === slug);
  return {
    prev: i > 0 ? flat[i - 1] : null,
    next: i >= 0 && i < flat.length - 1 ? flat[i + 1] : null,
  };
}

/** The breadcrumb with its product in front, so a Security "Features / CSPM" page reads as Security's. */
function productBreadcrumb(slug: string, breadcrumb: string) {
  const sec = DOC_SECTIONS.find((s) => s.items.some((i) => i.slug === slug));
  if (!sec || sec.product === "shared") return breadcrumb;
  const label = DOC_PRODUCT_LABEL[sec.product];
  return breadcrumb.startsWith(label) ? breadcrumb : `${label} / ${breadcrumb}`;
}

function docJsonLd(article: { title: string; slug: string; body: string; description?: string }) {
  // A page with a :::faq block also gets FAQPage structured data.
  const faq = faqJsonLd(article.body);
  return [
    ...(faq ? [faq] : []),
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: article.title,
      description: article.description || descriptionFromMarkdown(article.body) || article.title,
      mainEntityOfPage: `${SITE_URL}/docs/${article.slug}`,
      author: { "@type": "Organization", name: "Onam" },
      publisher: {
        "@type": "Organization",
        name: "Onam",
        logo: { "@type": "ImageObject", url: `${SITE_URL}/logo-512.png` },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Docs", item: `${SITE_URL}/docs` },
        { "@type": "ListItem", position: 3, name: article.title },
      ],
    },
  ];
}

function DocArticle() {
  const { article } = Route.useLoaderData();
  const hero = hasHero(article.body);
  // A hero page gets the full column (its hero is wide), so no side TOC.
  const headings = hero ? [] : extractHeadings(article.body);
  const { prev, next } = findNeighbors(article.slug);

  return (
    <div className="flex gap-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(docJsonLd(article)) }}
      />
      <div className="flex-1 min-w-0 pb-16">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-caption mb-4">
          <Link to="/docs" className="inline-flex min-h-6 items-center hover:text-brand">Docs</Link>
          <ChevronRight className="w-3.5 h-3.5" aria-hidden />
          <span className="text-ink">{productBreadcrumb(article.slug, article.breadcrumb)}</span>
        </nav>
        {!hero && (
          <h1 className="font-display font-medium text-ink text-h1-sm md:text-4xl tracking-tight leading-[1.08]">
            {article.title}
          </h1>
        )}
        <Prose source={article.body} />

        {/* Pager as ruled rows (SPEC 1.4, 2.5), then the compact offer as the article's last block (SPEC 9.3). */}
        {(prev || next) && (
          <nav aria-label="Previous and next article" className="mt-16 border-t border-line">
            {prev && (
              <Link
                to="/docs/$"
                params={{ _splat: prev.slug }}
                className="group flex min-h-12 items-baseline justify-between gap-4 border-b border-line py-4"
              >
                <span className="font-mono text-xs uppercase tracking-[0.04em] text-caption">Previous</span>
                <span className="text-right font-semibold text-ink group-hover:text-brand group-hover:underline">{prev.title}</span>
              </Link>
            )}
            {next && (
              <Link
                to="/docs/$"
                params={{ _splat: next.slug }}
                className="group flex min-h-12 items-baseline justify-between gap-4 border-b border-line py-4"
              >
                <span className="font-mono text-xs uppercase tracking-[0.04em] text-caption">Next</span>
                <span className="text-right font-semibold text-ink group-hover:text-brand group-hover:underline">{next.title}</span>
              </Link>
            )}
          </nav>
        )}
        <OfferBand compact title="Try this on your own cloud." />
      </div>

      {headings.length > 0 && (
        <aside aria-label="On this page" className="hidden xl:block w-56 shrink-0">
          <div className="sticky top-24">
            <nav aria-label="In this article">
            <div className="font-mono text-xs uppercase tracking-[0.04em] text-caption mb-3">On this page</div>
            <ul className="space-y-1.5 border-l border-line pl-4">
              {headings.map((h) => (
                <li key={h.id}>
                  <a
                    href={`#${slugifyHeading(h.text)}`}
                    className="text-sm text-body hover:text-brand leading-snug block"
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
            </nav>
          </div>
        </aside>
      )}
    </div>
  );
}
