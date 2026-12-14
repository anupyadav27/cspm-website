import { createFileRoute, Link, notFound, redirect } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import { Prose, faqJsonLd } from "@/components/site/Prose";
import { relatedPosts, type BlogPost } from "@/data/blog-posts";
import { retiredTarget } from "@/data/retired-pages";
import { seo, SITE_URL } from "@/lib/seo";
import { getAuthor, personJsonLd } from "@/data/authors";
import { ChevronRight, Newspaper } from "@/components/site/icons";
import { Backdrop } from "@/components/site/system";
import { Band } from "@/components/site/ledger/Band";
import { OfferBand } from "@/components/site/ledger/OfferBand";

/** "November 27, 2026" -> "2026-11-27", from the local calendar date (toISOString would shift it a day in UTC+ zones). */
const isoDate = (d: string) => {
  const t = new Date(d);
  return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
};

/**
 * A body may open with an `:::answer` block: the short answer, shown in a box above the
 * article and used as the meta description. Blog-only; Prose never sees it.
 */
function splitAnswer(body: string): { answer?: string; rest: string } {
  const m = /^\s*:::answer[^\n]*\n([\s\S]*?)\n:::\s*\n/.exec(body);
  if (!m) return { rest: body };
  return { answer: m[1].trim(), rest: body.slice(m[0].length) };
}

function plainAnswer(md: string) {
  return md.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[*`]/g, "").replace(/\s+/g, " ").trim();
}

function articleJsonLd(p: BlogPost) {
  const author = getAuthor(p.author);
  const reviewer = p.reviewedBy ? getAuthor(p.reviewedBy) : undefined;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.title,
    description: p.excerpt,
    // A named Person with an @id that resolves to /company/team/<slug>, not an
    // anonymous Organization — the entity Google can corroborate.
    author: author ? personJsonLd(author) : { "@type": "Organization", name: "Onam Security" },
    ...(reviewer ? { reviewedBy: personJsonLd(reviewer) } : {}),
    datePublished: isoDate(p.date),
    dateModified: isoDate(p.updated ?? p.date),
    mainEntityOfPage: `${SITE_URL}/resources/blog/${p.slug}`,
    image: `${SITE_URL}/og-image.png`,
    publisher: {
      "@type": "Organization",
      name: "Onam Security",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo-512.png` },
    },
  };
}

export const Route = createFileRoute("/resources/blog/$slug")({
  loader: async ({ params }) => {
    // Retired or merged posts 301 to the post that absorbed them (src/data/retired-pages.ts).
    const moved = retiredTarget(`/resources/blog/${params.slug}`);
    if (moved) throw redirect({ href: moved, statusCode: 301 });
    // Loaded per route (phase 9A): keeps this data out of the client entry chunk.
    const { getPost } = await import("@/data/blog-posts");
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return { post };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Not found | Onam Security" }, { name: "robots", content: "noindex" }] };
    }
    const p = loaderData.post;
    const answer = p.body ? splitAnswer(p.body).answer : undefined;
    return seo({
      title: p.seoTitle ?? `${p.title} | Onam Security`,
      description: p.seoDescription ?? (answer ? plainAnswer(answer) : p.excerpt),
      path: `/resources/blog/${p.slug}`,
      ogType: "article",
    });
  },
  component: Article,
  notFoundComponent: NotFound,
});

function NotFound() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-6 py-24 text-center">
        <h1 className="font-display font-semibold text-3xl text-ink">Post not found</h1>
        <p className="mt-3 text-body">This article may have been moved or unpublished.</p>
        <div className="mt-6">
          <BrandButton to="/resources/blog">Back to the blog</BrandButton>
        </div>
      </div>
    </SiteLayout>
  );
}

function fallbackBody(p: BlogPost) {
  return `
${p.excerpt}

The full article is not published yet. In the meantime:

- Read the [platform overview](/platform) for how Onam works.
- Browse the [documentation](/docs).
- Book time with the team via [Request a demo](/request-demo).
`;
}

function Article() {
  const { post } = Route.useLoaderData();
  const { answer, rest: body } = splitAnswer(post.body ?? fallbackBody(post));
  const related = relatedPosts(post);
  const ctaFrom = `/resources/blog/${post.slug}`;
  const author = getAuthor(post.author);
  const reviewer = post.reviewedBy ? getAuthor(post.reviewedBy) : undefined;

  return (
    <SiteLayout>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            articleJsonLd(post),
            // A post with a :::faq block also gets FAQPage structured data.
            ...(post.body && faqJsonLd(post.body) ? [faqJsonLd(post.body)] : []),
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/resources/blog` },
                { "@type": "ListItem", position: 3, name: post.title },
              ],
            },
          ]),
        }}
      />
      {/* Below 640 px the ruled note moves after the post body (CSS order only), so its Start free link is not
          at the fold under the consent strip (QA-UI finding 2). */}
      <article className="flex flex-col">
        <section className="relative overflow-hidden border-b border-line bg-white">
          <Backdrop tone="light" color="#084A50" pattern="dots" icon={Newspaper} className="opacity-80" />
          <div className="relative max-w-3xl mx-auto px-6 pt-16 pb-12 md:pt-20 md:pb-14">
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-caption mb-6">
              <Link to="/resources" className="inline-flex min-h-6 items-center hover:text-brand">Resources</Link>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden />
              <Link to="/resources/blog" className="inline-flex min-h-6 items-center hover:text-brand">Blog</Link>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden />
              <span className="text-ink">{post.category}</span>
            </nav>
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-xs font-semibold uppercase tracking-wider bg-brand-tint text-brand-hover border border-line">
              {post.category}
            </span>
            <h1 className="mt-4 font-display font-medium text-ink text-h1-sm md:text-4xl tracking-tight leading-[1.08]">
              {post.title}
            </h1>
            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-caption">
              {author ? (
                <Link to="/company/team/$slug" params={{ slug: author.slug }} className="inline-flex min-h-6 items-center font-medium text-ink hover:text-brand">
                  By {author.name}, {author.role}
                </Link>
              ) : (
                <span className="font-medium text-ink">Onam Security</span>
              )}
              {reviewer && (
                <>
                  <span>•</span>
                  <Link to="/company/team/$slug" params={{ slug: reviewer.slug }} className="inline-flex min-h-6 items-center hover:text-brand">
                    Reviewed by {reviewer.name}
                  </Link>
                </>
              )}
              <span>•</span>
              <span>{post.date}</span>
              {post.updated && post.updated !== post.date && (
                <>
                  <span>•</span>
                  <span>Updated {post.updated}</span>
                </>
              )}
              <span>•</span>
              <span>{post.readTime} read</span>
            </div>
          </div>
          <div className="relative max-w-3xl mx-auto px-6">
            <div className="h-px bg-line" />
          </div>
        </section>

        <section className="order-3 w-full max-w-3xl mx-auto px-6 pt-8 pb-8 sm:order-none sm:pb-0">
          {/* Ruled note (SPEC 9.2, decision 1): the audit scan folds into Start free, so the button became a
              Start free text link; the sentence is unchanged. */}
          <div className="border-y border-line py-4">
            <p className="text-sm text-body">
              <span className="font-semibold text-ink">Would rather we looked for you?</span>{" "}
              We run a free one-time audit scan of one cloud account and go through the results with you. No charge, no commitment.{" "}
              <Link to="/start-free" search={{ from: ctaFrom } as never} className="ledger-link font-semibold">
                Start free
              </Link>
            </p>
          </div>
        </section>

        <section className="order-2 w-full max-w-3xl mx-auto px-6 py-14 sm:order-none">
          {answer && <AnswerBox source={answer} />}
          <Prose source={body} />
        </section>
      </article>

      {/* Related posts as a ruled list (band 2), then the offer band (band 7) (SPEC 1.4, 9.2). */}
      <Band type={2} title="Related posts">
        <ul className="border-t border-line">
          {related.map((p) => (
            <li key={p.slug} className="border-b border-line">
              <Link
                to="/resources/blog/$slug"
                params={{ slug: p.slug }}
                className="group grid gap-1 py-4 md:grid-cols-[10rem_minmax(0,1fr)_auto] md:items-baseline md:gap-6"
              >
                <span className="font-mono text-xs uppercase tracking-[0.04em] text-caption">{p.category}</span>
                <span className="text-lg font-semibold text-ink group-hover:text-brand group-hover:underline">{p.title}</span>
                <span className="text-sm text-caption">{p.date} • {p.readTime}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Band>

      <OfferBand
        title="See this on your own cloud, free"
        line="The free plan covers up to 25 units of cloud security with read-only cloud API scanning. It deploys no agent or scanner and needs no card. Register, and the team emails you the login."
      />
    </SiteLayout>
  );
}

/** The short answer at the top of a customer-question post (`:::answer`). */
function AnswerBox({ source }: { source: string }) {
  return (
    <aside aria-label="Short answer" className="mb-10 border-y border-line border-l-2 border-l-brand bg-white px-5 pt-4 pb-1">
      <div className="font-mono text-xs uppercase tracking-[0.04em] text-caption mb-2">The short answer</div>
      <Prose source={source} />
    </aside>
  );
}
