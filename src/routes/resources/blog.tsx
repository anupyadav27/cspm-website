import { createFileRoute, Link, Outlet, useMatches } from "@tanstack/react-router";
import { Newspaper } from "@/components/site/icons";
import { getAuthor } from "@/data/authors";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BLOG_POSTS, BLOG_CATEGORIES } from "@/data/blog-posts";
import { useState } from "react";
import { Backdrop } from "@/components/site/system";
import { OfferBand } from "@/components/site/ledger/OfferBand";
import { scrollRegion } from "@/components/site/ledger/ScrollRegion";

export const Route = createFileRoute("/resources/blog")({
  head: () => ({
    meta: [
      { title: "The Onam blog | Onam Security" },
      { name: "description", content: "Answers to the questions cloud security teams ask, with the commands and screens to check them yourself." },
      { property: "og:title", content: "The Onam blog | Onam Security" },
      { property: "og:description", content: "Answers to the questions cloud security teams ask, with the commands and screens to check them yourself." },
    ],
  }),
  component: BlogLayout,
});

function BlogLayout() {
  const matches = useMatches();
  const isChild = matches.some((m) => m.routeId === "/resources/blog/$slug");
  if (isChild) return <Outlet />;
  return <BlogIndex />;
}

function BlogIndex() {
  const [active, setActive] = useState<string | null>(null);
  const featured = BLOG_POSTS[0];
  const rest = BLOG_POSTS.slice(1);
  const filtered = active ? rest.filter((p) => p.category === active) : rest;

  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <Backdrop tone="light" color="#155A86" pattern="flow" icon={Newspaper} />
        <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-16 md:pt-28 md:pb-20">
          <div className="text-xs uppercase tracking-widest font-semibold text-brand-hover mb-3">Blog</div>
          <h1 className="font-display font-semibold text-ink text-4xl md:text-5xl tracking-tight max-w-3xl leading-[1.05]">
            The Onam blog
          </h1>
          <p className="mt-4 text-lg text-body max-w-2xl">
            Answers to the questions cloud security teams ask, with the commands and screens to check them yourself.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 pt-12">
        {/* Phase 2 B1: one scrolling row on phones so the filters stay above the consent strip at 375. Layout only. */}
        <div
          {...scrollRegion("Blog categories")}
          className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
        >
          <button
            onClick={() => setActive(null)}
            aria-pressed={active === null}
            className={`shrink-0 px-3.5 py-1.5 rounded-sm text-xs font-semibold border transition ${
              active === null
                ? "bg-brand text-white border-brand"
                : "bg-white text-ink border-line hover:border-line-strong"
            }`}
          >
            All posts
          </button>
          {BLOG_CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              aria-pressed={active === c}
              className={`shrink-0 px-3.5 py-1.5 rounded-sm text-xs font-semibold border transition ${
                active === c
                  ? "bg-brand text-white border-brand"
                  : "bg-white text-ink border-line hover:border-line-strong"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      {(!active || active === featured.category) && (
        <section className="max-w-7xl mx-auto px-6 pt-10">
          <Link
            to="/resources/blog/$slug"
            params={{ slug: featured.slug }}
            className="group block bg-white border border-line rounded-sm p-8 md:p-10 transition"
          >
            <div className="grid md:grid-cols-[1.4fr_1fr] gap-8 items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold uppercase tracking-wider bg-brand-tint text-brand-hover border border-line">
                    {featured.category}
                  </span>
                  <span className="text-xs uppercase tracking-widest font-semibold text-caption">Featured</span>
                </div>
                <h2 className="mt-4 font-display font-semibold text-ink text-3xl md:text-4xl leading-tight tracking-tight group-hover:text-brand">
                  {featured.title}
                </h2>
                <p className="mt-4 text-body leading-relaxed">{featured.excerpt}</p>
                <div className="mt-6 text-sm text-caption">
                  {getAuthor(featured.author)?.name ?? "Onam Security"} • {featured.date} • {featured.readTime} read
                </div>
              </div>
              <div className="relative aspect-[4/3] rounded-sm bg-paper-2 border border-line overflow-hidden">
                {/* Decorative watermark: drawn as SVG and hidden from assistive tech, so it is not
                    page text (contrast checks apply to text, not to decoration). */}
                <svg className="absolute inset-0 h-full w-full text-ink/10 select-none" aria-hidden="true" focusable="false">
                  <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle" fill="currentColor" className="font-display font-semibold" style={{ fontSize: 56 }}>
                    {featured.category}
                  </text>
                </svg>
              </div>
            </div>
          </Link>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((p) => (
            <Link
              key={p.slug}
              to="/resources/blog/$slug"
              params={{ slug: p.slug }}
              className="group bg-white border border-line rounded-sm p-6 transition flex flex-col"
            >
              <span className="inline-flex self-start items-center px-2 py-0.5 rounded-md text-xs font-semibold uppercase tracking-wider bg-brand-tint text-brand-hover border border-line">
                {p.category}
              </span>
              <h3 className="mt-3 font-display font-semibold text-lg text-ink leading-snug group-hover:text-brand">
                {p.title}
              </h3>
              <p className="mt-2 text-sm text-body line-clamp-3 flex-1">{p.excerpt}</p>
              <div className="mt-5 pt-4 border-t border-line text-xs text-caption flex items-center justify-between">
                <span>{getAuthor(p.author)?.name ?? "Onam Security"}</span>
                <span>{p.date} • {p.readTime}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      {/* Phase 2 round 2 (G2 ruling): the closing offer band on hub, index and utility pages. */}
      <OfferBand title="See Onam on your own cloud" />
    </SiteLayout>
  );
}
