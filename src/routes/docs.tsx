import { createFileRoute, Outlet, Link, useRouterState } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { DOC_SECTIONS, docGroups, type DocProduct } from "@/data/docs";
import { SUITE } from "@/data/product-suite";
import { Search } from "@/components/site/icons";
import { useState } from "react";
import { AI_PRODUCT } from "@/data/ai-product";

const DESCRIPTION =
  `Documentation for Onam: connect a cloud once, then Onam Security (cloud, SaaS and code security) and ${AI_PRODUCT}, your AI security analyst.`;

export const Route = createFileRoute("/docs")({
  head: () => ({
    meta: [
      { title: "Documentation | Onam" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Onam documentation" },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: DocsLayout,
});

/** Product colour for a docs group; platform and shared groups use ink and muted. */
function docProductColor(p: DocProduct): string {
  const suite = SUITE.find((s) => s.key === p);
  if (suite) return suite.color;
  return p === "platform" ? "#12191A" : "#566473";
}

function DocsLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const sections = DOC_SECTIONS.map((sec) => ({
    ...sec,
    items: query ? sec.items.filter((i) => i.title.toLowerCase().includes(query)) : sec.items,
  })).filter((sec) => sec.items.length > 0);
  const groups = docGroups(sections);

  return (
    <SiteLayout>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex gap-10 py-8">
          <aside aria-label="Documentation sidebar" className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-24">
              <div className="relative mb-5">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-caption" aria-hidden />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search docs"
                  aria-label="Search docs"
                  className="w-full pl-9 pr-3 py-2 text-base bg-white border border-line-strong rounded-sm focus:outline-none focus:border-brand"
                />
              </div>
              {/* The nav is its own vertical scroller (SPEC 2.5, 7.3): focusable so keyboard users can scroll it, and one
                  landmark named "Documentation" (no second region with the same name). */}
              <nav
                aria-label="Documentation"
                tabIndex={0}
                data-scroll-region=""
                className="max-h-[calc(100vh-10rem)] overflow-y-auto pr-2"
              >
                {groups.length === 0 && <p className="px-2 text-sm text-caption">No pages match “{q}”.</p>}
                {groups.map((g) => {
                  const color = docProductColor(g.product);
                  return (
                    <div key={g.product} className="mb-6">
                      <div className="flex items-center gap-2 px-2 mb-2">
                        <span className="w-2 h-2 shrink-0" style={{ backgroundColor: color }} aria-hidden />
                        <span className="text-sm font-semibold text-ink">{g.label}</span>
                      </div>
                      {g.sections.map((sec) => (
                        <div key={sec.heading} className="mb-3">
                          {/* A single-section product repeats its name; show the heading only when it adds something. */}
                          {sec.heading !== g.label && (
                            <div className="font-mono text-xs uppercase tracking-[0.04em] text-caption mb-1 px-2">
                              {sec.heading}
                            </div>
                          )}
                          <ul className="space-y-0.5">
                            {sec.items.map((it) => {
                              const active = path === `/docs/${it.slug}`;
                              return (
                                <li key={it.slug}>
                                  <Link
                                    to="/docs/$"
                                    params={{ _splat: it.slug }}
                                    aria-current={active ? "page" : undefined}
                                    className={`block px-2 py-1.5 text-sm rounded-sm transition ${
                                      active
                                        ? "bg-brand-tint text-brand-hover font-semibold"
                                        : "text-body hover:bg-surface hover:text-ink"
                                    }`}
                                  >
                                    {it.title}
                                  </Link>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </nav>
            </div>
          </aside>
          <div className="flex-1 min-w-0">
            <Outlet />
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
