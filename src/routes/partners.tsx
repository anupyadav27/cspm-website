import { createFileRoute, Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import {
  Building2,
  CheckCircle2,
  Cloud,
  Handshake,
  Network,
  Plug,
  ShieldCheck,
  Users,
} from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Backdrop, IconTile } from "@/components/site/system";
import { cn } from "@/lib/utils";
import { faqJsonLd, seo } from "@/lib/seo";
import { submitLead } from "@/lib/lead-capture";
import { errorSummary, fieldA11y, focusFirstInvalid } from "@/lib/form-a11y";

/**
 * /partners — partner request form (owner, 29 Nov 2026: "partners raise a request; we discuss the
 * model offline"). The page deliberately names no margins, discounts, fees or tiers: the model and
 * terms are agreed with each partner on a call. Claims are only cleared facts (marketing/facts/
 * product.yaml): the clouds below, customer-chosen hosting region, the free plan up to 25 units,
 * published unit prices, and the Microsoft Marketplace private offer already stated on /pricing.
 * The lead goes through the same capture as every form: stored in S3 first, then emailed to sales@
 * with a copy to Anup, kind "partner", route "partner".
 */
export const Route = createFileRoute("/partners")({
  head: () =>
    seo({
      title: "Partner with Onam: MSPs, MSSPs, SIs and resellers",
      description:
        "Cloud and security service providers, system integrators, resellers and technology partners: send a partner request. We agree the model with you on a call.",
      path: "/partners",
    }),
  component: PartnersPage,
});

const PARTNER_TYPES = [
  "Cloud or IT service provider (MSP)",
  "Security service provider (MSSP, SOC, MDR)",
  "System integrator or consultancy",
  "Reseller or distributor",
  "Technology or integration partner",
  "Referral partner",
  "Something else",
];
const CLIENTS = ["1–10", "11–50", "51–200", "More than 200", "Not sure"];
const CLOUDS = ["AWS", "Azure", "Google Cloud", "Oracle Cloud", "Alibaba Cloud", "IBM Cloud", "Kubernetes"];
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

const WHO = [
  { icon: Cloud, color: "#2563EB", title: "Cloud and IT service providers", body: "You build and run cloud for clients. Show them what is still exposed, with the fix for each item, at handover and every month after." },
  { icon: ShieldCheck, color: "#7C3AED", title: "Security service providers", body: "You run a SOC or MDR service. Add the cloud settings a SOC never gets an alert for: open storage, unused admin roles, risky paths to data." },
  { icon: Building2, color: "#059669", title: "System integrators and consultancies", body: "You deliver audits, migrations and compliance projects. Use Onam's findings and framework mapping as evidence in your work." },
  { icon: Network, color: "#D97706", title: "Resellers and distributors", body: "You sell security to a client base. Published unit prices keep quotes simple." },
  { icon: Plug, color: "#0891B2", title: "Technology partners", body: "Your product sits next to cloud security: ticketing, SIEM, identity, hosting. Talk to us about an integration." },
  { icon: Users, color: "#DB2777", title: "Referral partners", body: "You advise companies that run in the cloud. Introduce them, and we take it from there with you." },
];

const OFFER = [
  "A risk check of a client's cloud through read-only cloud roles, with the risks ranked and the fix for each",
  "Posture, identity, data and attack paths in one platform, plus compliance mapping for the frameworks your client names",
  "AWS, Azure, Google Cloud, Oracle Cloud, Alibaba Cloud and IBM Cloud, plus Kubernetes",
  "Hosting in the region your client needs, including India, the US and Europe",
  "Published unit prices, and a free plan up to 25 units for smaller clients to start on",
  "Clients can also buy through a Microsoft Marketplace private offer",
];

const STEPS = [
  { title: "Send a partner request", body: "Tell us who you are, who your clients are and what you have in mind. Anup, our founder, replies within one working day." },
  { title: "A call with Anup", body: "We talk about your clients, your services and what you want from a partnership. We can sign a mutual NDA first." },
  { title: "Agree the model", body: "Resell, refer, run it as a managed service, sell together or build an integration. The model and terms are agreed with you directly, not on this page." },
  { title: "Start with one client", body: "We run a first risk check for one of your clients together, and you lead the readout with us beside you." },
];

const FAQS = [
  {
    q: "What are the partner terms?",
    a: "They depend on how you want to work: reselling, referring, running Onam as a managed service, selling together or integrating. We agree the model and the terms with each partner on a call, so send a request and tell us what you have in mind.",
  },
  {
    q: "Can we try Onam before we partner?",
    a: "Yes. You can start on the free plan, up to 25 units, or ask for a free one-time audit scan of one of your own cloud accounts with a readout. Mention it in your partner request.",
  },
  {
    q: "Do you work with partners outside India?",
    a: "Yes. We talk to partners in any country. The hosting region is agreed per client, including India, the US and Europe.",
  },
  {
    q: "Who replies to a partner request?",
    a: "Anup Yadav, Onam's founder, reads every partner request and replies within one working day.",
  },
];

const inputCls =
  "mt-1.5 w-full rounded-[10px] border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-muted-500 focus:outline-none focus:ring-2 focus:ring-blue-500/30";

function PartnersPage() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <Backdrop tone="light" color="#2563EB" pattern="grid" icon={Handshake} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-16 md:pt-24 md:pb-20 grid lg:grid-cols-2 lg:grid-rows-[auto_1fr] gap-x-12 gap-y-8 items-start">
          <div className="lg:col-start-1 lg:row-start-1">
            <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted-500">Partners</div>
            <h1 className="mt-5 font-display font-black text-ink text-4xl md:text-5xl tracking-tight leading-[1.05]">
              Bring cloud security to your clients, with Onam behind you.
            </h1>
            <p className="mt-5 text-lg text-body leading-relaxed">
              For cloud and security service providers, system integrators, resellers and technology partners.
              Send a partner request and tell us what you have in mind. Anup, our founder, replies within one
              working day, and we agree the model with you on a call.
            </p>
          </div>

          <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-24">
            <PartnerForm />
          </div>

          <div className="lg:col-start-1 lg:row-start-2">
            <h2 className="font-display font-bold text-ink text-xl">What you can offer your clients</h2>
            <ul className="mt-4 space-y-2.5">
              {OFFER.map((c) => (
                <li key={c} className="flex gap-3 text-sm text-body leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-brand-500" aria-hidden />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-body">
              See{" "}
              <Link to="/pricing" className="text-brand-500 font-semibold hover:underline">
                pricing
              </Link>{" "}
              and the{" "}
              <Link to="/platform" className="text-brand-500 font-semibold hover:underline">
                platform
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="bg-[#F7F9FC] border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="font-display font-black text-ink text-3xl tracking-tight">Who we work with</h2>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {WHO.map((r) => (
              <div key={r.title} className="bg-white border border-line rounded-2xl p-5">
                <IconTile icon={r.icon} color={r.color} />
                <h3 className="mt-4 font-display font-bold text-ink">{r.title}</h3>
                <p className="mt-1.5 text-sm text-body leading-relaxed">{r.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="font-display font-black text-ink text-3xl tracking-tight">How it works</h2>
          <ol className="mt-8 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="w-8 h-8 shrink-0 rounded-full bg-brand-500 text-white grid place-items-center text-sm font-bold">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-display font-bold text-ink">{s.title}</h3>
                  <p className="mt-1 text-sm text-body leading-relaxed">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-[#F7F9FC]">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <h2 className="font-display font-black text-ink text-3xl tracking-tight">Partner questions</h2>
          <div className="mt-8 space-y-4">
            {FAQS.map((f) => (
              <div key={f.q} className="bg-white border border-line rounded-2xl p-5">
                <h3 className="font-display font-bold text-ink">{f.q}</h3>
                <p className="mt-2 text-sm text-body leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

function PartnerForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    companyUrl: "",
    title: "",
    country: "",
    reason: "",
    size: "",
    message: "",
  });
  const [selectedClouds, setSelectedClouds] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  /** Hidden honeypot field — see submitLead. */
  const [website, setWebsite] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const toggleCloud = (c: string) =>
    setSelectedClouds((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = "Please enter your name.";
    if (!form.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errs.email = "Please enter a valid work email.";
    if (!form.company.trim()) errs.company = "Please enter your company.";
    if (!form.country) errs.country = "Please pick your country.";
    if (!form.reason) errs.reason = "Please pick the closest match.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      focusFirstInvalid(formRef.current);
      return;
    }

    setSending(true);
    try {
      await submitLead({
        data: { kind: "partner", ...form, clouds: selectedClouds, products: ["security"], website },
      });
      setSubmitted(true);
    } catch {
      setErrors({
        submit: "Something went wrong sending that. Please email sales@onamsecurity.com and we'll pick it up.",
      });
    } finally {
      setSending(false);
    }
  };

  const field = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setForm({ ...form, [key]: e.target.value }),
  });
  const border = (key: string) => (errors[key] ? "border-[#E32D25]" : "border-[#CBD5E1]");
  const err = (key: string) =>
    errors[key] && (
      <p id={`partner-${key}-error`} className="mt-1 text-xs text-[#C81E1E]">
        {errors[key]}
      </p>
    );
  const a11y = (key: string) => fieldA11y(`partner-${key}`, errors[key]);

  return (
    <div className="bg-white border border-line rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,24,40,.04),0_12px_28px_rgba(16,24,40,.06)]">
      {submitted ? (
        <div className="text-center py-8" role="status">
          <div className="w-14 h-14 rounded-full bg-tint-blue grid place-items-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-brand-500" />
          </div>
          <h2 className="mt-5 font-display font-black text-ink text-2xl tracking-tight">Thank you. We have it.</h2>
          <p className="mt-3 text-body leading-relaxed">
            Anup, our founder, will reply within one working day to set up a call. We have also sent you a
            confirmation email.
          </p>
        </div>
      ) : (
        <form ref={formRef} onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div aria-live="polite" className="sr-only">
            {errorSummary(Object.keys(errors).filter((k) => k !== "submit").length)}
          </div>
          <div>
            <h2 className="font-display font-black text-ink text-2xl tracking-tight">Send a partner request</h2>
            <p className="mt-1 text-sm text-body">Takes about two minutes. We agree the model with you on a call.</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="partner-name" className="block text-sm font-semibold text-ink">Name</label>
              <input id="partner-name" {...a11y("name")} {...field("name")} autoComplete="name" placeholder="Alex Rivera" className={cn(inputCls, border("name"))} />
              {err("name")}
            </div>
            <div>
              <label htmlFor="partner-email" className="block text-sm font-semibold text-ink">Work email</label>
              <input id="partner-email" {...a11y("email")} type="email" {...field("email")} autoComplete="email" placeholder="you@company.com" className={cn(inputCls, border("email"))} />
              {err("email")}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="partner-company" className="block text-sm font-semibold text-ink">Company</label>
              <input id="partner-company" {...a11y("company")} {...field("company")} autoComplete="organization" placeholder="Acme Cloud Services" className={cn(inputCls, border("company"))} />
              {err("company")}
            </div>
            <div>
              <label htmlFor="partner-companyUrl" className="block text-sm font-semibold text-ink">
                Company website <span className="text-muted-500 font-normal">(optional)</span>
              </label>
              <input id="partner-companyUrl" {...field("companyUrl")} type="url" autoComplete="url" placeholder="https://acme.com" className={cn(inputCls, "border-[#CBD5E1]")} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="partner-title" className="block text-sm font-semibold text-ink">
                Job title <span className="text-muted-500 font-normal">(optional)</span>
              </label>
              <input id="partner-title" {...field("title")} autoComplete="organization-title" placeholder="Head of Partnerships" className={cn(inputCls, "border-[#CBD5E1]")} />
            </div>
            <div>
              <label htmlFor="partner-country" className="block text-sm font-semibold text-ink">Country</label>
              <select id="partner-country" {...a11y("country")} {...field("country")} className={cn(inputCls, border("country"))}>
                <option value="">Select…</option>
                {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {err("country")}
            </div>
          </div>
          <div>
            <label htmlFor="partner-reason" className="block text-sm font-semibold text-ink">What kind of partner are you?</label>
            <select id="partner-reason" {...a11y("reason")} {...field("reason")} className={cn(inputCls, border("reason"))}>
              <option value="">Select…</option>
              {PARTNER_TYPES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            {err("reason")}
          </div>
          <div>
            <label htmlFor="partner-size" className="block text-sm font-semibold text-ink">
              How many clients run in the cloud? <span className="text-muted-500 font-normal">(optional)</span>
            </label>
            <select id="partner-size" {...field("size")} className={cn(inputCls, "border-[#CBD5E1]")}>
              <option value="">Select…</option>
              {CLIENTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <fieldset>
            <legend className="block text-sm font-semibold text-ink">
              Which clouds do your clients use? <span className="text-muted-500 font-normal">(optional)</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {CLOUDS.map((c) => {
                const active = selectedClouds.includes(c);
                return (
                  <button
                    type="button"
                    key={c}
                    aria-pressed={active}
                    onClick={() => toggleCloud(c)}
                    className={cn(
                      "min-h-6 px-3 py-1.5 rounded-full text-xs font-semibold border transition",
                      active ? "bg-brand-500 text-white border-brand-500" : "bg-white text-ink border-[#CBD5E1] hover:border-muted-500",
                    )}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div>
            <label htmlFor="partner-message" className="block text-sm font-semibold text-ink">
              What do you have in mind? <span className="text-muted-500 font-normal">(optional)</span>
            </label>
            <textarea
              id="partner-message"
              {...field("message")}
              rows={3}
              placeholder="Your services, the clients you'd offer it to, or how you'd like to work together."
              className={cn(inputCls, "border-[#CBD5E1]")}
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            className="w-full inline-flex justify-center items-center rounded-[10px] px-4 py-3 text-sm font-semibold bg-brand-500 text-white hover:bg-brand-600 shadow-[0_1px_2px_rgba(16,24,40,.06),0_4px_10px_rgba(37,99,235,.20)] transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {sending ? "Sending…" : "Send partner request"}
          </button>
          {errors.submit && (
            <p role="alert" className="text-xs text-[#C81E1E] text-center">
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
          <p className="text-xs text-muted-500 text-center">
            By submitting, you agree to be contacted by Onam about a partnership. No spam.
          </p>
        </form>
      )}
    </div>
  );
}
