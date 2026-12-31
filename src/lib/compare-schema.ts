/**
 * JSON-LD for the comparison pages (competitor pages plan, 30 Dec 2026, item B3): WebPage,
 * BreadcrumbList, ItemList and FAQPage only. No Review, Rating, AggregateRating or Product markup:
 * the scores are our own, so they stay in the page text and are never marked up as ratings.
 * List items, breadcrumbs and FAQ text passed in must also be visible on the page.
 */
import { SITE_URL, faqJsonLd } from "@/lib/seo";

type Input = {
  path: string;
  title: string;
  description: string;
  /** Last breadcrumb, as shown on the page. Absent on the hub itself. */
  crumb?: string;
  list?: { name: string; items: { name: string; path?: string }[] };
  faqs?: { q: string; a: string }[];
};

export function compareJsonLd({ path, title, description, crumb, list, faqs }: Input): object[] {
  const context = "https://schema.org";
  const url = `${SITE_URL}${path}`;
  const trail = [
    { name: "Home", item: `${SITE_URL}/` },
    { name: "Compare", item: `${SITE_URL}/compare` },
    ...(crumb ? [{ name: crumb, item: url }] : []),
  ];
  return [
    { "@context": context, "@type": "WebPage", name: title, description, url },
    {
      "@context": context,
      "@type": "BreadcrumbList",
      itemListElement: trail.map((t, i) => ({ "@type": "ListItem", position: i + 1, ...t })),
    },
    ...(list
      ? [
          {
            "@context": context,
            "@type": "ItemList",
            name: list.name,
            numberOfItems: list.items.length,
            itemListElement: list.items.map((it, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: it.name,
              ...(it.path ? { url: `${SITE_URL}${it.path}` } : {}),
            })),
          },
        ]
      : []),
    ...(faqs?.length ? [faqJsonLd(faqs)] : []),
  ];
}
