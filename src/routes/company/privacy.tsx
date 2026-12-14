import { createFileRoute } from "@tanstack/react-router";
import { FileText } from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/seo";
import { Backdrop } from "@/components/site/system";

export const Route = createFileRoute("/company/privacy")({
  head: () =>
    seo({
      title: "Privacy Policy | Onam",
      description:
        "How Onam Security collects, uses, and protects data, including cloud connection metadata, sub-processors, retention, and user rights.",
      path: "/company/privacy",
    }),
  component: PrivacyPage,
});

const sections: { id: string; title: string; body: React.ReactNode }[] = [
  {
    id: "overview",
    title: "Overview",
    body: (
      <>
        <p>
          This Privacy Policy explains how Onam Security ("Onam", "we", "us") collects, uses, and
          protects data when you visit our website, sign up for an account, or connect a cloud
          environment to the Onam platform. This page is maintained by Onam Security and is not an
          independent certification.
        </p>
      </>
    ),
  },
  {
    id: "what-we-collect",
    title: "What data we collect",
    body: (
      <>
        <p>We collect three categories of data:</p>
        <ul className="list-disc pl-6 space-y-2 mt-2">
          <li>
            <strong className="text-ink">Account data.</strong> Name, work email, company, and role
            you provide when creating an account or requesting a demo.
          </li>
          <li>
            <strong className="text-ink">Cloud configuration metadata.</strong> Onam reads
            configuration metadata from the cloud accounts you connect, for example, IAM policy
            documents, resource tags, security-group rules, and encryption settings. Onam does not
            read data-plane content (the objects inside your S3 buckets, the rows in your databases,
            or the payloads in your queues), except where you adopt Onam's data security posture
            management (DSPM) content scanning by deploying the DSPM scanner in your own cloud
            account or the on-premises collector; only then does DSPM read data contents. Everything
            else Onam does is read-only and does not read data contents.
          </li>
          <li>
            <strong className="text-ink">Product usage data.</strong> Basic telemetry about how the
            Onam UI is used (page views, feature interactions, error events), used to improve the
            product.
          </li>
          <li>
            <strong className="text-ink">Website analytics data.</strong> If you consent, Google
            Analytics records how this marketing website is used: pages viewed, referring source,
            approximate location, and device type. This is separate from the product telemetry above
            and is covered in{" "}
            <a href="#cookies" className="ledger-link font-semibold">
              Cookies and website analytics
            </a>
            .
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "How we use it",
    body: (
      <p>
        We use the data above to operate the Onam platform, deliver findings and reports to you,
        provide support, improve product quality, and communicate about your account. We do not sell
        your data. We do not use your cloud configuration data to train shared machine-learning
        models across customers.
      </p>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and website analytics",
    body: (
      <>
        <p>
          This website uses Google Analytics 4 to understand which pages are useful: which content
          holds attention, which paths lead to a demo request, and which channels bring people here.
          Google Analytics sets cookies in your browser.
        </p>
        <p className="mt-2">
          The cookie notice on this website reads: &ldquo;We use Google Analytics to see which pages
          help. It runs only if you accept. If you decline, nothing loads. Change your mind any time
          in Cookie settings.&rdquo;
        </p>
        <p className="mt-2">
          <strong className="text-ink">It does not load unless you accept it.</strong> On your first
          visit you are asked to accept or decline, and nothing analytics-related is requested or
          stored before you answer. Declining is a single click, the same as accepting. If you
          decline, no Google Analytics script is loaded, no cookies are set, and the site works
          exactly as it otherwise would. Your choice is remembered in your browser's local storage,
          with the date you made it, and you are asked again after 12 months.
        </p>
        <p className="mt-2">
          To change your mind at any time, use <strong className="text-ink">Cookie settings</strong>{" "}
          at the foot of every page: it shows your current choice and lets you accept or decline
          again. If you decline after accepting, Google Analytics stops for this site and its
          cookies are removed. This website sets no advertising, remarketing, or cross-site tracking
          cookies.
        </p>
        <p className="mt-2">
          <strong className="text-ink">Videos.</strong> Some pages show a video hosted on YouTube, a
          Google service. Until you press Play, the page shows only a cover image served from this
          website and nothing is requested from YouTube or Google. Pressing Play loads the video
          from youtube-nocookie.com, and from then on YouTube (Google) may set cookies and receive
          your IP address under Google's own privacy policy. Playing a video does not depend on your
          analytics choice.
        </p>
      </>
    ),
  },
  {
    id: "cloud-connection-data",
    title: "Cloud connection data",
    body: (
      <>
        <p>
          When you connect a cloud account to Onam, we store the identifiers required to
          authenticate to that account, for example, role ARNs and service-principal IDs. For AWS we
          store no secret: Onam assumes a role you create. Where a cloud needs a stored credential
          (for example an OCI API key or an Alibaba Cloud access key), it is kept in AWS Secrets
          Manager, encrypted with AWS KMS.
        </p>
        <p className="mt-2">
          Posture scanning uses read-only permissions. If you enable agentless workload scanning,
          the onboarding template creates scan resources inside your own account, and those
          resources can create and delete short-lived snapshots and scan machines; Onam&rsquo;s own
          role can only start that workflow. Details are on our{" "}
          <a href="/trust#cloud-access" className="ledger-link font-semibold">
            Trust Center
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "subprocessors",
    title: "Sub-processors",
    body: (
      <>
        <p>
          Onam uses a small number of sub-processors to operate the service. Current sub-processors
          include cloud infrastructure providers, email delivery, identity providers used to sign in
          to Onam, and, for visitors to this website who consent to analytics, Google (Google
          Analytics 4). A current list is available on request from{" "}
          <a href="mailto:hello@onamsecurity.com" className="ledger-link font-semibold">
            hello@onamsecurity.com
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "retention",
    title: "Data retention",
    body: (
      <>
        <p>
          Findings and configuration snapshots are retained per the plan you're on: 30 days on Free,
          1 year on Pro, and custom retention on Enterprise. Account data is retained while your
          account is active and deleted or anonymised within 90 days of account closure, subject to
          legal-hold obligations.
        </p>
      </>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>
          Depending on your jurisdiction, you may have the right to access, correct, delete, port,
          or restrict processing of your personal data. To exercise any of these rights, email{" "}
          <a href="mailto:privacy@onamsecurity.com" className="ledger-link font-semibold">
            privacy@onamsecurity.com
          </a>
          . We will respond within the timelines required by applicable law.
        </p>
        <p>
          Grievance Officer: under India's Digital Personal Data Protection Act, 2023, you can raise
          a grievance about how we process your personal data with our Grievance Officer at{" "}
          <a href="mailto:privacy@onamsecurity.com" className="ledger-link font-semibold">
            privacy@onamsecurity.com
          </a>
          . We will acknowledge and resolve grievances within the timelines the Act sets.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Security",
    body: (
      <p>
        We implement administrative, technical, and physical safeguards designed to protect the data
        we hold. See our{" "}
        <a href="/trust" className="ledger-link font-semibold">
          Trust Center
        </a>{" "}
        for details on encryption, access, sub-processors and vulnerability disclosure.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        We may update this policy from time to time. Material changes will be posted here and, where
        appropriate, communicated by email.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        Questions about this policy or your data can be sent to{" "}
        <a href="mailto:privacy@onamsecurity.com" className="ledger-link font-semibold">
          privacy@onamsecurity.com
        </a>
        .
      </p>
    ),
  },
];

function PrivacyPage() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b border-line bg-white">
        <Backdrop
          tone="light"
          color="#63676A"
          pattern="dots"
          icon={FileText}
          className="opacity-70"
        />
        <div className="relative max-w-4xl mx-auto px-6 pt-20 pb-14 md:pt-24 md:pb-16">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-caption">Legal</div>
          <h1 className="mt-5 font-display font-semibold text-ink text-4xl md:text-5xl tracking-tight leading-[1.05]">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm text-caption">Last updated: November 2026</p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="max-w-4xl mx-auto px-6 grid lg:grid-cols-[220px_1fr] gap-10">
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              <div className="text-xs uppercase tracking-widest font-semibold text-caption mb-3">
                On this page
              </div>
              <nav aria-label="On this page" className="space-y-1.5">
                {sections.map((s) => (
                  <a
                    key={s.id}
                    href={`#${s.id}`}
                    className="block text-sm text-body hover:text-brand transition"
                  >
                    {s.title}
                  </a>
                ))}
              </nav>
            </div>
          </aside>
          <article className="space-y-10">
            {sections.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-24">
                <h2 className="font-display font-semibold text-ink text-2xl tracking-tight">
                  {s.title}
                </h2>
                <div className="mt-3 text-body leading-relaxed">{s.body}</div>
              </section>
            ))}
          </article>
        </div>
      </section>
    </SiteLayout>
  );
}
