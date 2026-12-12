import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { CheckCircle2, Mail, ShieldAlert, Lock, MessageSquare } from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { cn } from "@/lib/utils";
import { seo } from "@/lib/seo";
import { submitLead } from "@/lib/lead-capture";
import { errorSummary, fieldA11y, focusFirstInvalid } from "@/lib/form-a11y";
import { SUITE, type SuiteKey } from "@/data/product-suite";
import { Backdrop } from "@/components/site/system";
import { AI_PRODUCT } from "@/data/ai-product";
import { OfferBand } from "@/components/site/ledger/OfferBand";

export const Route = createFileRoute("/company/contact")({
  head: () =>
    seo({
      title: "Contact | Onam",
      description:
        `Get in touch with Onam about Onam Security or ${AI_PRODUCT}: general questions, pre-sales, security disclosure, and privacy.`,
      path: "/company/contact",
    }),
  component: ContactPage,
});

const reasons = [
  "General question",
  "Pre-sales & pricing",
  // Cost and recovery were Estate/FinOps/DRM, retired 17 Nov 2026.
  "A second opinion on our cloud security",
  "Partner or integration enquiry",
  "Press or analyst",
];

const inboxes = [
  { icon: Mail, iconColor: "#084A50", label: "General", email: "hello@onamsecurity.com", note: "For everything else." },
  { icon: ShieldAlert, iconColor: "#B42318", label: "Security disclosure", email: "security@onamsecurity.com", note: "Report a vulnerability — see our disclosure policy." },
  { icon: Lock, iconColor: "#17703A", label: "Privacy", email: "hello@onamsecurity.com", note: "Data subject requests and privacy questions." },
];

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", reason: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [products, setProducts] = useState<SuiteKey[]>([]);
  /** Hidden honeypot field — see submitLead. It was missing from this form until 27 Nov 2026. */
  const [website, setWebsite] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const toggleProduct = (k: SuiteKey) =>
    setProducts((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Please enter your name.";
    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errs.email = "Please enter a valid email.";
    if (!form.reason) errs.reason = "Please pick a reason.";
    if (!form.message.trim()) errs.message = "Please write a short message.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      focusFirstInvalid(formRef.current);
      return;
    }

    // Only show success once the lead is actually persisted server-side.
    setSending(true);
    try {
      await submitLead({ data: { kind: "contact", ...form, products, website } });
      setSubmitted(true);
    } catch {
      setErrors({
        submit: "Something went wrong sending that. Please email sales@onamsecurity.com directly.",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <Backdrop tone="light" color="#084A50" pattern="dots" icon={MessageSquare} />
        {/* Phase 2 B1: tighter on phones so the form's product toggles sit above the consent strip at 375 x 667. Layout only. */}
        <div className="relative max-w-6xl mx-auto px-6 pt-10 pb-10 sm:pt-20 sm:pb-16 md:pt-28 md:pb-20">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-caption">Contact</div>
          <h1 className="mt-3 sm:mt-5 font-display font-semibold text-ink text-4xl md:text-5xl tracking-tight leading-[1.05]">
            Get in touch.
          </h1>
          <p className="mt-3 sm:mt-5 text-lg text-body max-w-2xl">
            One inbox for questions, one for disclosure, one for privacy — and a form below if you'd rather write us that way.
          </p>
        </div>
      </section>

      <section className="bg-white py-8 sm:py-16">
        <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-[1.4fr_1fr] gap-10 items-start">
          <div className="bg-white border border-line rounded-sm p-5 sm:p-8">
            {submitted ? (
              <div className="text-center py-8" role="status">
                <div className="w-14 h-14 rounded-full bg-brand-tint grid place-items-center mx-auto">
                  <CheckCircle2 className="w-7 h-7 text-brand" />
                </div>
                <h2 className="mt-5 font-display font-semibold text-ink text-2xl tracking-tight">Message received.</h2>
                {/* Same promise as the acknowledgement email (lead-inbound.ts, kind "contact"). */}
                <p className="mt-3 text-body">
                  Thanks. Anup, Onam's founder, will reply to you himself within one working day. We have also sent
                  you a confirmation email.
                </p>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div aria-live="polite" className="sr-only">
                  {errorSummary(Object.keys(errors).filter((k) => k !== "submit").length)}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-semibold text-ink">Name</label>
                    <input
                      id="contact-name"
                      {...fieldA11y("contact-name", errors.name)}
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Alex Rivera"
                      className={cn("mt-1.5 w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-caption focus:outline-none focus:ring-2 focus:ring-brand/30", errors.name ? "border-critical" : "border-line")}
                    />
                    {errors.name && <p id="contact-name-error" className="mt-1 text-xs text-critical">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-semibold text-ink">Work email</label>
                    <input
                      id="contact-email"
                      {...fieldA11y("contact-email", errors.email)}
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="you@company.com"
                      className={cn("mt-1.5 w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-caption focus:outline-none focus:ring-2 focus:ring-brand/30", errors.email ? "border-critical" : "border-line")}
                    />
                    {errors.email && <p id="contact-email-error" className="mt-1 text-xs text-critical">{errors.email}</p>}
                  </div>
                </div>
                <fieldset>
                  <legend className="block text-sm font-semibold text-ink">
                    Which product is this about? <span className="text-caption font-normal">(optional)</span>
                  </legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {SUITE.map((p) => {
                      const active = products.includes(p.key);
                      return (
                        <button
                          type="button"
                          key={p.key}
                          aria-pressed={active}
                          onClick={() => toggleProduct(p.key)}
                          className={cn(
                            "px-3 py-1.5 rounded-sm text-xs font-semibold border transition",
                            active
                              ? "bg-brand text-white border-brand"
                              : "bg-white text-ink border-line hover:border-line-strong",
                          )}
                        >
                          {p.name}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="contact-reason" className="block text-sm font-semibold text-ink">Reason</label>
                  <select
                    id="contact-reason"
                    {...fieldA11y("contact-reason", errors.reason)}
                    value={form.reason}
                    onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    className={cn("mt-1.5 w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/30", errors.reason ? "border-critical" : "border-line")}
                  >
                    <option value="">Select one…</option>
                    {reasons.map((r) => <option key={r} value={r}>{r}</option>)}
                  </select>
                  {errors.reason && <p id="contact-reason-error" className="mt-1 text-xs text-critical">{errors.reason}</p>}
                  {form.reason === "Partner or integration enquiry" && (
                    <p className="mt-2 text-xs text-body">
                      Partners: the{" "}
                      <Link to="/partners" className="font-semibold text-brand hover:underline">
                        partner request form
                      </Link>{" "}
                      asks the questions we need for a first call.
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-sm font-semibold text-ink">Message</label>
                  <textarea
                    id="contact-message"
                    {...fieldA11y("contact-message", errors.message)}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    rows={5}
                    placeholder="A short note about what you're looking for."
                    className={cn("mt-1.5 w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-caption focus:outline-none focus:ring-2 focus:ring-brand/30", errors.message ? "border-critical" : "border-line")}
                  />
                  {errors.message && <p id="contact-message-error" className="mt-1 text-xs text-critical">{errors.message}</p>}
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full inline-flex justify-center items-center rounded-sm px-4 py-3 text-sm font-semibold bg-brand text-white hover:bg-brand-hover transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {sending ? "Sending…" : "Send message"}
                </button>
                {errors.submit && (
                  <p role="alert" className="text-xs text-critical text-center">{errors.submit}</p>
                )}
                {/* Honeypot: hidden from humans, irresistible to bots. */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  aria-hidden="true"
                  style={{ position: "absolute", left: "-9999px", width: 1, height: 1 }}
                />
              </form>
            )}
          </div>

          <aside className="space-y-4">
            {inboxes.map((i) => {
              const Icon = i.icon;
              return (
                <a
                  key={i.email}
                  href={`mailto:${i.email}`}
                  className="block bg-white border border-line rounded-sm p-5 hover:border-brand transition group"
                >
                  <div className="flex items-start gap-4">
                    <div
                      className="w-11 h-11 rounded-xl grid place-items-center shrink-0"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${i.iconColor} 12%, #FFFFFF)`,
                        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${i.iconColor} 22%, transparent)`,
                      }}
                    >
                      <Icon className="w-5 h-5" style={{ color: i.iconColor }} />
                    </div>
                    <div>
                      <div className="text-xs uppercase tracking-widest font-bold text-caption">{i.label}</div>
                      <div className="mt-1 font-display font-bold text-ink group-hover:text-brand transition">{i.email}</div>
                      <p className="mt-1.5 text-sm text-body leading-relaxed">{i.note}</p>
                    </div>
                  </div>
                </a>
              );
            })}
          </aside>
        </div>
      </section>
      {/* Phase 2 round 2 (G2 ruling): the closing offer band on hub, index and utility pages. */}
      <OfferBand title="See Onam on your own cloud" />
    </SiteLayout>
  );
}
