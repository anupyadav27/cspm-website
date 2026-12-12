import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Mail, ShieldCheck } from "@/components/site/icons";
import type { ReactNode } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { BrandButton } from "@/components/site/BrandButton";
import { OfferBand } from "@/components/site/ledger/OfferBand";
import { seo } from "@/lib/seo";
import { FRAMEWORKS } from "@/lib/product-facts";
import { AI_PRODUCT } from "@/data/ai-product";
import { Backdrop } from "@/components/site/system";
import { ScrollRegion } from "@/components/site/ledger/ScrollRegion";

/**
 * Trust Center — /trust
 *
 * Source: marketing/onam-assets/trust/TRUST-CENTER.md (draft 2026-09-26, owner decisions
 * 2026-09-27), checked read-only against the product repository. Rules for this page:
 *
 * - Onam holds NO certification, attestation or registry listing. Nothing here may say or
 *   imply otherwise. A roadmap item moves to "achieved" only when the certificate, report or
 *   registry URL exists and facts/product.yaml records it as cleared.
 * - Every "OWNER TO CONFIRM" line in the draft was left OUT. Add one only after the owner
 *   confirms it in the draft.
 * - Encryption wording is fixed by product.yaml (company.note). Do not shorten it to a
 *   blanket "fully encrypted".
 * - /.well-known/security.txt points at #vulnerability-disclosure and #acknowledgments.
 *   Keep those ids.
 */

const UPDATED = "5 October 2026";
const SECURITY_EMAIL = "security@onamsecurity.com";

export const Route = createFileRoute("/trust")({
  head: () =>
    seo({
      title: "Trust Center: how Onam protects your data | Onam",
      description:
        "Onam Trust Center: how Onam connects to your clouds, what each product reads and stores, encryption, sub-processors, and how to report a vulnerability.",
      path: "/trust",
    }),
  component: TrustPage,
});

const SECTIONS = [
  { id: "where-we-are", label: "Compliance mapping" },
  { id: "cloud-access", label: "How Onam connects" },
  { id: "per-product", label: "What each product reads and stores" },
  { id: "data", label: "What we store" },
  { id: "encryption", label: "Encryption" },
  { id: "sign-in", label: "Sign-in and access" },
  { id: "isolation", label: "Keeping customers apart" },
  { id: "logging", label: "Logging and backups" },
  { id: "sub-processors", label: "Sub-processors" },
  { id: "vulnerability-disclosure", label: "Vulnerability disclosure" },
  { id: "acknowledgments", label: "Acknowledgments" },
];

const CLOUD_ACCESS: { cloud: string; create: string; access: string }[] = [
  {
    cloud: "AWS",
    create: "An IAM role that Onam assumes with an External ID",
    access:
      "AWS-managed SecurityAudit and ReadOnlyAccess policies, read of AWS Organizations account lists, and permission to start Onam's scan workflow in your account",
  },
  {
    cloud: "Azure",
    create: "Role assignments for Onam's service principal",
    access: "Built-in Reader and Storage Blob Data Reader",
  },
  {
    cloud: "Google Cloud",
    create: "A service account",
    access: "Viewer, Cloud Asset Viewer and Security Reviewer; billing read only if you opt in",
  },
  {
    cloud: "Oracle Cloud (OCI)",
    create: "A dedicated user and group",
    access:
      "read policies across the tenancy, including users, groups, policies, vaults, keys and secret metadata",
  },
  {
    cloud: "Alibaba Cloud",
    create: "A dedicated RAM user",
    access: "A dedicated read-only RAM policy",
  },
  {
    cloud: "IBM Cloud",
    create: "A service ID",
    access: "Viewer-level (read-only) access, scoped to a resource group",
  },
];

/**
 * Per-product reads and stores. ONLY facts stated in the docs: operations.ts
 * (operations/overview, availability, security), trust-reference.ts. If a fact is not in
 * those docs, leave it out. (Estate, FinOps and DRM rows removed 17 Nov 2026: retired.)
 */
const PER_PRODUCT: { name: string; href: string; docs: string; reads: string; stores: string; never: string }[] = [
  {
    name: "Onam Security",
    href: "/platform",
    docs: "/docs/trust/security",
    reads:
      "Cloud configuration and metadata through the access described above. Posture scanning and data classification do not read the contents of your files, objects or database rows.",
    stores:
      "Configuration and metadata from your clouds, findings, and the asset and attack-path graph, described in detail in the sections below.",
    never:
      "Posture scanning uses read permissions only. Agentless workload scanning, if you enable it, runs inside your own account.",
  },
  {
    name: AI_PRODUCT,
    href: "/onam-ai",
    docs: "/docs/operations/security",
    reads:
      "Your Onam Security data. Answers are produced by Amazon Bedrock in the region agreed with you, one customer's data per request.",
    stores:
      "An append-only, hash-chained audit trail of every turn, tool call, decision and approval, and the evidence behind each claim. Sensitive values are masked in its answers.",
    never:
      "Changes nothing in your cloud until a person approves that exact change; then it runs only that change. Every change carries its undo plan, shown before you approve. Auto-run of safe fixes is off by default. Customer data is never used to train or fine-tune a model.",
  },
];

const SUB_PROCESSORS: { name: string; purpose: string; location: string }[] = [
  {
    name: "Amazon Web Services",
    purpose:
      "Hosting, databases, key management, and Amazon Bedrock in Onam's AWS account for AI features. Optional AI features that send code to a model are opt-in and off by default; a customer admin switches them on.",
    location:
      "The region agreed with each customer (US, Europe, India or other regions) to meet your compliance requirements",
  },
  {
    name: "Mistral AI",
    purpose:
      "Fallback model provider for optional AI features, used only if the default, Amazon Bedrock in Onam's AWS account, is unavailable",
    location: "Mistral AI's hosted API",
  },
  {
    name: "Google Workspace",
    purpose: "Email and collaboration",
    location: "Google's standard hosting regions",
  },
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line pt-10">
      <h2 className="text-2xl font-semibold tracking-[-0.4px] text-ink">{title}</h2>
      <div className="mt-4 space-y-4 text-base leading-relaxed text-body">{children}</div>
    </section>
  );
}

function TrustPage() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden bg-white">
        <Backdrop tone="light" color="#17703A" pattern="rings" icon={ShieldCheck} />
        <div className="relative mx-auto max-w-[900px] px-5 pt-20 pb-10 md:pt-24 md:pb-14">
        <div className="inline-flex items-center gap-2 rounded-sm border border-line bg-white px-3 py-1.5 text-xs font-semibold uppercase tracking-[2px] text-brand">
          <ShieldCheck className="h-3.5 w-3.5" />
          Trust Center
        </div>
        <h1 className="mt-4 font-display text-h1-sm font-medium leading-[1.08] tracking-tight text-ink md:text-4xl xl:text-6xl">
          Security at Onam
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-body">
          Onam reads your cloud (its resources and configuration) so it can tell you what you
          run and what is exposed. That makes our own security part of the product. This page explains, plainly,
          how Onam connects to your clouds, what each product reads and stores, and what we have
          and have not done yet.
        </p>
        <p className="mt-3 text-sm text-caption">Last updated {UPDATED}.</p>

        <nav
          aria-label="On this page"
          className="mt-8 rounded-sm border border-line bg-surface p-5"
        >
          <p className="text-xs font-semibold uppercase tracking-[1.5px] text-caption">
            On this page
          </p>
          <ul className="mt-3 grid gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="inline-flex min-h-6 items-center text-brand hover:underline">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      </section>

      <div className="mx-auto max-w-[900px] space-y-12 px-5 pb-16">
        <Section id="where-we-are" title="Compliance mapping">
          <p>
            Onam&rsquo;s product maps <em>your</em> findings to {FRAMEWORKS} compliance frameworks.
            That is a product feature, not a statement about Onam&rsquo;s own certification.
          </p>
        </Section>

        <Section id="cloud-access" title="How Onam connects to your clouds">
          <p>
            You grant access with a template we provide, run in your own account, so you can read
            every permission before you deploy it.
          </p>
          <ScrollRegion label="Cloud access permissions" className="rounded-sm border border-line">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-surface text-ink">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cloud</th>
                  <th className="px-4 py-3 font-semibold">What you create</th>
                  <th className="px-4 py-3 font-semibold">Access level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {CLOUD_ACCESS.map((r) => (
                  <tr key={r.cloud} className="align-top">
                    <td className="px-4 py-3 font-semibold text-ink">{r.cloud}</td>
                    <td className="px-4 py-3">{r.create}</td>
                    <td className="px-4 py-3">{r.access}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
          <p>
            <strong className="text-ink">Posture scanning is read-only.</strong> It uses read
            permissions only.
          </p>
          <p>
            <strong className="text-ink">
              Agentless workload scanning runs inside your account.
            </strong>{" "}
            If you enable it (AWS, Azure, Google Cloud), the template also creates resources in your
            account: a scan workflow, short-lived scan machines built from disk snapshots, and a
            storage bucket for results. Those resources hold the permissions needed to create and
            delete snapshots and scan machines; Onam&rsquo;s own role can only start that workflow,
            not create or delete resources itself. Leftover scan resources are removed automatically
            after a set number of hours.
          </p>
          <p>
            <strong className="text-ink">What Onam reads.</strong> AWS&rsquo;s ReadOnlyAccess
            policy and Azure&rsquo;s Storage Blob Data Reader role are broad enough to read stored
            objects, not only configuration. Onam requests them so data security posture management
            can locate where sensitive data lives. Posture scanning and data classification read
            configuration and metadata; they do not read the contents of your files, objects or
            database rows.
          </p>
        </Section>

        <Section id="per-product" title="What each product reads and stores">
          <p>
            Onam Security and {AI_PRODUCT} run in the same console, behind the same login, and work
            from the same connection to your clouds. Here is what each reads, what it keeps, and what
            it does not do.
          </p>
          <div className="grid gap-4">
            {PER_PRODUCT.map((p) => (
              <div key={p.name} className="rounded-sm border border-line bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-semibold text-ink">
                    <Link to={p.href} className="hover:text-brand">
                      {p.name}
                    </Link>
                  </h3>
                  <Link to={p.docs} className="text-sm font-semibold text-brand hover:underline">
                    Read the docs
                  </Link>
                </div>
                <dl className="mt-3 grid gap-3 text-base sm:grid-cols-[110px_1fr]">
                  <dt className="font-semibold text-ink">Reads</dt>
                  <dd>{p.reads}</dd>
                  <dt className="font-semibold text-ink">Stores</dt>
                  <dd>{p.stores}</dd>
                  <dt className="font-semibold text-ink">Never</dt>
                  <dd>{p.never}</dd>
                </dl>
              </div>
            ))}
          </div>
        </Section>

        <Section id="data" title="What we store, and where">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-ink">Hosting:</strong> Onam runs on AWS, in the region
              agreed with you (US, Europe, India or other regions) so you can meet your own
              compliance requirements.
            </li>
            <li>
              <strong className="text-ink">What we store:</strong> configuration and metadata
              from your clouds, findings, the asset and attack-path graph, and your users&rsquo;
              account details, in PostgreSQL and a graph database (Neo4j).
            </li>
            <li>
              <strong className="text-ink">Your cloud credentials:</strong> where a cloud
              needs a stored credential (for example an OCI API key or an Alibaba Cloud access key),
              it is kept in AWS Secrets Manager, which encrypts it with AWS KMS. For AWS we store no
              secret: Onam assumes your role.
            </li>
            <li>
              <strong className="text-ink">Your source code (AI Code Fix only):</strong> when
              you run a fix, the repository is cloned for that run and the clone is deleted when it
              finishes. The Git token is used for that request only and is never stored or logged.
              See{" "}
              <Link to="/platform/ai-code-fix" className="text-brand underline">
                AI Code Fix
              </Link>
              .
            </li>
            <li>
              <strong className="text-ink">Retention and deletion:</strong> customer data is
              kept for 30 days after a customer deactivates, then deleted.
            </li>
          </ul>
        </Section>

        <Section id="encryption" title="Encryption">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-ink">At rest:</strong> customer data is encrypted at
              rest. Stored credentials are encrypted by AWS KMS through Secrets Manager.
            </li>
            <li>
              <strong className="text-ink">In transit:</strong> data is encrypted in transit
              for all customer-facing and service-to-service traffic, with one internal job being
              moved to TLS. Browser-to-Onam traffic uses HTTPS.
            </li>
          </ul>
        </Section>

        <Section id="sign-in" title="Signing in and access control">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="text-ink">Single sign-on:</strong> SAML 2.0 (set up per
              organisation), OpenID Connect, Google and Microsoft sign-in.
            </li>
            <li>
              <strong className="text-ink">Multi-factor authentication:</strong> use your
              identity provider&rsquo;s MFA through single sign-on. Built-in MFA for password
              sign-in is not available yet.
            </li>
            <li>
              <strong className="text-ink">Session cookies</strong> are HttpOnly, Secure in
              production, and SameSite=Lax.
            </li>
            <li>
              <strong className="text-ink">Roles:</strong> users are invited into an
              organisation and can be limited to specific cloud accounts. Read-only roles cannot
              start scans or fixes.
            </li>
          </ul>
        </Section>

        <Section id="isolation" title="Keeping customers apart">
          <p>
            Every customer&rsquo;s data carries a tenant identifier. In our main databases,
            PostgreSQL row-level security policies make the database itself refuse to return another
            tenant&rsquo;s rows.
          </p>
        </Section>

        <Section id="logging" title="Logging and backups">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              Reads of the product&rsquo;s data views are written to an audit log: who, what, when,
              from where, and the result.
            </li>
            <li>Databases are backed up with AWS Backup.</li>
          </ul>
        </Section>

        <Section id="sub-processors" title="Sub-processors">
          <p>The third parties that process customer data on our behalf today:</p>
          <ScrollRegion label="Sub-processors" className="rounded-sm border border-line">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-surface text-ink">
                <tr>
                  <th className="px-4 py-3 font-semibold">Sub-processor</th>
                  <th className="px-4 py-3 font-semibold">Purpose</th>
                  <th className="px-4 py-3 font-semibold">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {SUB_PROCESSORS.map((r) => (
                  <tr key={r.name} className="align-top">
                    <td className="px-4 py-3 font-semibold text-ink">{r.name}</td>
                    <td className="px-4 py-3">{r.purpose}</td>
                    <td className="px-4 py-3">{r.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollRegion>
          <p>We will update this list before adding a new sub-processor.</p>
        </Section>

        <Section id="vulnerability-disclosure" title="Vulnerability disclosure">
          <p>
            Found a security issue in Onam? Email{" "}
            <a href={`mailto:${SECURITY_EMAIL}`} className="font-semibold text-brand underline">
              {SECURITY_EMAIL}
            </a>
            . Please give us enough detail to reproduce it, and a reasonable time to fix it before
            telling others.
          </p>
          <p>
            <strong className="text-ink">Safe harbor.</strong> We will not take legal action
            against research done in good faith that avoids privacy violations, data destruction and
            service disruption, and that tests only accounts you own.
          </p>
          <p>
            Our machine-readable contact file is at{" "}
            <a href="/.well-known/security.txt" className="text-brand underline">
              /.well-known/security.txt
            </a>
            .
          </p>
        </Section>

        <Section id="acknowledgments" title="Acknowledgments">
          <p>We thank the researchers who report issues to us. None have been reported yet.</p>
        </Section>

        <section className="rounded-sm border border-line bg-white p-7">
          <h2 className="text-xl font-semibold tracking-[-0.3px] text-ink">Ask us</h2>
          <p className="mt-3 text-base leading-relaxed text-body">
            Security questionnaire, DPA request, or a question this page does not answer? Write to
            us. We aim to answer standard security questionnaires within 2 working days.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <BrandButton href={`mailto:${SECURITY_EMAIL}`} size="lg">
              <Mail className="h-4 w-4" />
              {SECURITY_EMAIL}
            </BrandButton>
            <BrandButton to="/company/privacy" variant="secondary" size="lg">
              Privacy policy
              <ArrowRight className="h-4 w-4" />
            </BrandButton>
          </div>
        </section>
      </div>

      {/* Closing offer (SPEC 9.2): Trust leads with Book a demo; "Ask us" (the security email) stays above it. */}
      <OfferBand
        lead="demo"
        product="security"
        title="See Onam on your own cloud"
        line="Walk through what Onam reads and stores with the team, or start on the free plan."
      />
    </SiteLayout>
  );
}
