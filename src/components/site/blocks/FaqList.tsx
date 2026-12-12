import { type ReactNode } from "react";
import { FaqRows } from "@/components/site/ledger/RuledFaq";

/**
 * :::faq Questions customers ask
 * ### Does Onam read our prompts?
 * No. It reads configuration through read-only roles.
 * ### Which clouds are covered?
 * AWS, Azure and Google Cloud.
 * :::
 *
 * Each `### ` line is a question; the markdown under it is the answer.
 * Pages that contain one also emit FAQPage JSON-LD (see faqJsonLd in Prose.tsx), so this renders the ruled rows of
 * RuledFaq without a schema block of its own (phase 2 SPEC 4: one FAQ look, one FAQPage per page).
 */
export function FaqList({ title, items }: { title?: string; items: { q: string; a: ReactNode }[] }) {
  return (
    <section aria-label={title || "Frequently asked questions"} className="my-8">
      {title && <h3 className="mb-3 font-display text-xl font-medium text-ink">{title}</h3>}
      <FaqRows faqs={items} />
    </section>
  );
}
