import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { CheckCircle2, MessageSquare, Timer, Users, Cloud, CalendarCheck } from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ProductDemo } from "@/components/site/DemoVideos";
import { Backdrop, IconTile } from "@/components/site/system";
import { cn } from "@/lib/utils";
import { seo } from "@/lib/seo";
import { submitLead } from "@/lib/lead-capture";
import { errorSummary, fieldA11y, focusFirstInvalid } from "@/lib/form-a11y";
import { SUITE, type SuiteKey } from "@/data/product-suite";
import { AI_PRODUCT } from "@/data/ai-product";
import { OfferBand } from "@/components/site/ledger/OfferBand";

const PRODUCT_KEYS: SuiteKey[] = ["security", "aiops"];

/**
 * The ?product= key a link carries. "agentic-soc" since phase 4 (14 Dec 2026); the old "aiops" is accepted as an
 * alias. Inside the form the suite key ("aiops") picks the card; the lead is stored with the public key.
 */
type DemoKey = "security" | "agentic-soc";
const DEMO_KEYS: Record<string, DemoKey> = { security: "security", "agentic-soc": "agentic-soc", aiops: "agentic-soc" };
const toSuiteKey = (k: DemoKey): SuiteKey => (k === "agentic-soc" ? "aiops" : k);
const toDemoKey = (k: SuiteKey): string => (k === "aiops" ? "agentic-soc" : k);

/** `from`: the page whose CTA sent the visitor; read by submitLead as the lead's source. */
type DemoSearch = { product?: DemoKey; from?: string };

export const Route = createFileRoute("/request-demo")({
  validateSearch: (search: Record<string, unknown>): DemoSearch => {
    const raw = typeof search.product === "string" ? search.product.toLowerCase() : "";
    const out: DemoSearch = DEMO_KEYS[raw] ? { product: DEMO_KEYS[raw] } : {};
    if (typeof search.from === "string" && search.from) out.from = search.from.slice(0, 200);
    return out;
  },
  head: () =>
    seo({
      title: "Book a demo | Onam",
      description:
        `Book a 45-minute demo of Onam Security or ${AI_PRODUCT}, your AI security analyst, with someone who knows the product. No deck, no generic walkthrough.`,
      path: "/request-demo",
    }),
  component: RequestDemo,
});

const clouds = ["AWS", "Azure", "GCP", "OCI", "AliCloud", "IBM", "Kubernetes"];

/** Cloud accounts, subscriptions or projects in scope — sizes the call and the quote. */
const SIZES = ["1–10 accounts", "11–50 accounts", "51–200 accounts", "More than 200 accounts", "Not sure yet"];
/** Used to schedule the call in the visitor's working hours. */
const COUNTRIES = [
  "India",
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Saudi Arabia",
  "Singapore",
  "Australia",
  "Canada",
  "Germany",
  "Other",
];

const expectations = [
  {
    icon: Users,
    iconColor: "#084A50",
    title: "Talk to someone who knows the product you picked",
    body: "Not a sales script. The person on the call works with that product and the problem it solves.",
  },
  {
    icon: Cloud,
    iconColor: "#17703A",
    title: "Your environment, if you want it",
    body: "With your OK, we look at your own cloud during the call rather than staged data. If you would rather not, we use a demo account.",
  },
  {
    icon: Timer,
    iconColor: "#8A5A00",
    title: "45 minutes, focused on your situation",
    body: "No deck, no generic walkthrough. We start from the question you came with.",
  },
  {
    icon: MessageSquare,
    iconColor: "#084A50",
    title: "Zero pressure",
    body: "If Onam isn't a fit, we'll tell you honestly.",
  },
];

const inputCls =
  "mt-1.5 w-full rounded-sm border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-caption focus:outline-none focus:ring-2 focus:ring-brand/30";

function RequestDemo() {
  const { product } = Route.useSearch();
  const [form, setForm] = useState({ email: "", name: "", title: "", company: "", country: "", size: "", message: "" });
  const [selectedClouds, setSelectedClouds] = useState<string[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<SuiteKey[]>(product ? [toSuiteKey(product)] : []);
  const [submitted, setSubmitted] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  /** Hidden honeypot field — see submitLead. */
  const [website, setWebsite] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const toggleCloud = (c: string) =>
    setSelectedClouds((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const toggleProduct = (k: SuiteKey) =>
    setSelectedProducts((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));

  const picked = SUITE.filter((s) => selectedProducts.includes(s.key));
  const heading =
    picked.length === 1
      ? `See ${picked[0].name} on your own cloud in 45 minutes.`
      : "See Onam running against your own cloud in 45 minutes.";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errs.email = "Please enter a valid work email.";
    if (!form.name.trim()) errs.name = "Please enter your name.";
    if (!form.company.trim()) errs.company = "Please enter your company.";
    // Only email, name and company are required (audit F9). Country, clouds and size are optional:
    // the call itself establishes them.
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      focusFirstInvalid(formRef.current);
      return;
    }

    // Only show success once the lead is actually persisted server-side.
    setSending(true);
    try {
      await submitLead({
        data: {
          kind: "demo",
          ...form,
          // No product picked means the visitor wants the whole platform.
          products: (selectedProducts.length ? selectedProducts : PRODUCT_KEYS).map(toDemoKey),
          clouds: selectedClouds,
          website,
        },
      });
      setFirstName(form.name.trim().split(/\s+/)[0] ?? "");
      setSubmitted(true);
    } catch {
      setErrors({
        submit: "Something went wrong sending that. Please email sales@onamsecurity.com and we'll pick it up.",
      });
    } finally {
      setSending(false);
    }
  };

  const errCount = Object.keys(errors).filter((k) => k !== "submit").length;
  const errText = (id: string, key: string) =>
    errors[key] && (
      <p id={`${id}-error`} className="mt-1 text-xs text-critical">
        {errors[key]}
      </p>
    );
  const border = (key: string) => (errors[key] ? "border-critical" : "border-line");
  const optional = <span className="text-caption font-normal">(optional)</span>;

  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <Backdrop tone="light" color="#084A50" pattern="grid" icon={CalendarCheck} />
        {/* Three blocks so that on a phone the form comes straight after the heading (audit F5);
            at lg the intro and the details share the left column and the form sits on the right. */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16 md:pt-24 md:pb-20 grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] gap-x-12 gap-y-8 items-start">
          <div className="lg:col-start-1 lg:row-start-1">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-caption">Book a demo</div>
            <h1 className="mt-5 font-display font-semibold text-ink text-4xl md:text-5xl tracking-tight leading-[1.05]">
              {heading}
            </h1>
            <p className="mt-5 text-lg text-body leading-relaxed">
              No deck. No generic walkthrough. A working session with someone who knows the product
              (cloud, SaaS and code security, or {AI_PRODUCT}, your AI security analyst) and the problem
              it is meant to solve.
            </p>
            <p className="mt-4 text-sm text-body leading-relaxed">
              Would you rather try it yourself first?{" "}
              <Link to="/start-free" search={{ from: "/request-demo" } as never} className="ledger-link font-semibold">
                Start free
              </Link>{" "}
              on up to 25 units, with no meeting and no card.
            </p>
          </div>

          <div className="bg-white border border-line rounded-sm p-6 sm:p-8 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24">
            {submitted ? (
              <div className="text-center py-8" role="status">
                <div className="w-14 h-14 rounded-full bg-brand-tint grid place-items-center mx-auto">
                  <CheckCircle2 className="w-7 h-7 text-brand" />
                </div>
                {/* Same promise as the acknowledgement email (lead-inbound.ts, kind "demo"). */}
                <h2 className="mt-5 font-display font-semibold text-ink text-2xl tracking-tight">
                  Thanks{firstName ? `, ${firstName}` : ""}. We have your request.
                </h2>
                <p className="mt-3 text-body leading-relaxed">
                  Anup, Onam's founder, will reply to you himself within one working day to agree a time for your
                  45-minute session. We have also sent you a confirmation email.
                </p>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} className="space-y-5" noValidate>
                <p className="text-sm text-body">
                  Three fields are required. Everything else helps us prepare, and is optional.
                </p>
                <div aria-live="polite" className="sr-only">
                  {errorSummary(errCount)}
                </div>
                {/* Order (owner, 14 Nov 2026): who you are, then your cloud, then optional notes. */}
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-caption">1 · About you</div>
                <div>
                  <label htmlFor="demo-email" className="block text-sm font-semibold text-ink">Work email</label>
                  <input
                    id="demo-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@company.com"
                    className={cn(inputCls, border("email"))}
                    {...fieldA11y("demo-email", errors.email)}
                  />
                  {errText("demo-email", "email")}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="demo-name" className="block text-sm font-semibold text-ink">Name</label>
                    <input
                      id="demo-name"
                      autoComplete="name"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Alex Rivera"
                      className={cn(inputCls, border("name"))}
                      {...fieldA11y("demo-name", errors.name)}
                    />
                    {errText("demo-name", "name")}
                  </div>
                  <div>
                    <label htmlFor="demo-company" className="block text-sm font-semibold text-ink">Company</label>
                    <input
                      id="demo-company"
                      autoComplete="organization"
                      required
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Acme Corp"
                      className={cn(inputCls, border("company"))}
                      {...fieldA11y("demo-company", errors.company)}
                    />
                    {errText("demo-company", "company")}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="demo-title" className="block text-sm font-semibold text-ink">
                      Job title {optional}
                    </label>
                    <input
                      id="demo-title"
                      autoComplete="organization-title"
                      value={form.title}
                      onChange={(e) => setForm({ ...form, title: e.target.value })}
                      placeholder="Head of Cloud Security"
                      className={cn(inputCls, "border-line")}
                    />
                  </div>
                  <div>
                    <label htmlFor="demo-country" className="block text-sm font-semibold text-ink">
                      Country {optional}
                    </label>
                    <select
                      id="demo-country"
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      className={cn(inputCls, "border-line")}
                    >
                      <option value="">Select…</option>
                      {COUNTRIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="pt-2 text-xs font-semibold uppercase tracking-[0.16em] text-caption">2 · Your cloud {optional}</div>
                <fieldset>
                  <legend className="block text-sm font-semibold text-ink">Cloud provider(s)</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {clouds.map((c) => {
                      const active = selectedClouds.includes(c);
                      return (
                        <button
                          type="button"
                          key={c}
                          aria-pressed={active}
                          onClick={() => toggleCloud(c)}
                          className={cn(
                            "px-3 py-1.5 rounded-sm text-xs font-semibold border transition",
                            active
                              ? "bg-brand text-white border-brand"
                              : "bg-white text-ink border-line hover:border-caption",
                          )}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
                <div>
                  <label htmlFor="demo-size" className="block text-sm font-semibold text-ink">
                    How many cloud accounts, subscriptions or projects?
                  </label>
                  <select
                    id="demo-size"
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    className={cn(inputCls, "border-line")}
                  >
                    <option value="">Select…</option>
                    {SIZES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <fieldset>
                  <legend className="block text-sm font-semibold text-ink">
                    Products to see <span className="text-caption font-normal">(leave empty for both)</span>
                  </legend>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SUITE.map((s) => {
                      const active = selectedProducts.includes(s.key);
                      const Icon = s.icon;
                      return (
                        <button
                          type="button"
                          key={s.key}
                          aria-pressed={active}
                          onClick={() => toggleProduct(s.key)}
                          className={cn(
                            "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition",
                            active ? "bg-brand-tint border-brand" : "bg-white border-line hover:border-caption",
                          )}
                        >
                          <Icon className="w-4 h-4 shrink-0" style={{ color: s.color }} aria-hidden />
                          <span className="font-semibold text-ink">{s.name}</span>
                          {s.badge && (
                            <span className="ml-auto text-xs font-semibold text-caption">{s.badge}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="pt-2 text-xs font-semibold uppercase tracking-[0.16em] text-caption">3 · Anything else {optional}</div>
                <div>
                  <label htmlFor="demo-message" className="block text-sm font-semibold text-ink">
                    What would you like us to focus on?
                  </label>
                  <textarea
                    id="demo-message"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    rows={3}
                    placeholder="Tell us a bit about your environment or what you'd like to focus on."
                    className={cn(inputCls, "border-line")}
                  />
                </div>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full inline-flex justify-center items-center rounded-sm px-4 py-3 text-sm font-semibold bg-brand text-white hover:bg-brand-hover transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {sending ? "Sending…" : "Book a demo"}
                </button>
                {errors.submit && (
                  <p role="alert" className="text-xs text-critical text-center">
                    {errors.submit}
                  </p>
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
                <p className="text-xs text-caption text-center">
                  By submitting, you agree to be contacted by the Onam team about the products you picked. No spam, ever.
                </p>
              </form>
            )}
          </div>
          <div className="lg:col-start-1 lg:row-start-2 space-y-4">
            {expectations.map((e) => (
              <div
                key={e.title}
                className="bg-white border border-line rounded-sm p-5 flex gap-4 items-start"
              >
                <IconTile icon={e.icon} color={e.iconColor} />
                <div>
                  <div className="font-display font-semibold text-ink">{e.title}</div>
                  <p className="mt-1 text-sm text-body leading-relaxed">{e.body}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>
      {(selectedProducts.length === 0 || selectedProducts.includes("security")) && (
        <ProductDemo
          compact
          clips={["dashboard", "scan", "attack"]}
          eyebrow="While you wait"
          title="A look at the Onam Security console."
          gradientWords="Onam Security console."
          subtitle="An illustrative preview of Onam Security console views. Figures are examples; the live demo uses your cloud or a demo account."
        />
      )}
      {/* Phase 2 round 2 (G2 ruling): the closing offer band on hub, index and utility pages. */}
      <OfferBand title="See Onam on your own cloud" />
    </SiteLayout>
  );
}
