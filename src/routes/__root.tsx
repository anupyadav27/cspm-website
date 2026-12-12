import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SITE_URL, GSC_VERIFICATION } from "../lib/seo";
import { AI_PRODUCT } from "../data/ai-product";
import { analyticsScripts } from "../lib/analytics";
import { ConsentBanner } from "../components/site/ConsentBanner";
import { TalkToUs } from "../components/site/TalkToUs";

const STRUCTURED_DATA = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Onam Security",
    alternateName: "Onam",
    url: SITE_URL,
    logo: `${SITE_URL}/logo-512.png`,
    description:
      `Onam Security: cloud security (CSPM, CIEM, DSPM, AI security, vulnerability and workload protection, attack paths, CDR), SaaS security and code security across AWS, Azure, GCP, OCI, Alibaba, IBM and Kubernetes, with ${AI_PRODUCT}, the AI security analyst and agentic SOC that fixes with your approval. Posture scanning connects through read-only cloud roles; agentless workload scanning runs inside your account. Based in Noida, India. Priced per unit: $20 per unit a month on Complete, $14 per unit on Posture.`,
    slogan: "Cloud, SaaS and code security, with an AI security analyst.",
    address: {
      "@type": "PostalAddress",
      streetAddress: "AF-08 & 09, C-58, TOT, Sector-62",
      addressLocality: "Noida",
      addressRegion: "Uttar Pradesh",
      postalCode: "201301",
      addressCountry: "IN",
    },
    founder: { "@type": "Person", name: "Anup Yadav" },
    knowsAbout: [
      "Cloud Security Posture Management (CSPM)",
      "Cloud Infrastructure Entitlement Management (CIEM)",
      "Cloud-Native Application Protection Platform (CNAPP)",
      "Attack path analysis",
      "Cloud threat detection and response (CDR)",
      "Cloud compliance automation",
      "Kubernetes security",
      "Cloud asset inventory",
      "Data security posture management (DSPM)",
      "SaaS security posture management (SSPM)",
      "Application and code security (SAST, SCA, DAST)",
    ],
    // sameAs consolidates the brand entity across properties. It is also how
    // Google disambiguates "Onam Security" from the Onam festival — add every
    // official profile as it goes live (LinkedIn, GitHub, Crunchbase).
    sameAs: [
      "https://www.linkedin.com/company/onamsecurity/",
      "https://github.com/onamsecurity",
      "https://x.com/onamsecurity",
      "https://www.youtube.com/@Onamsecurity",
      "https://www.crunchbase.com/organization/onamsecurity",
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "Onam",
    alternateName: "Onam Security — cloud security platform",
    url: SITE_URL,
    publisher: { "@id": `${SITE_URL}/#organization` },
  },
];

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-black gradient-text">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-[#0B1220]">Page not found</h2>
        <p className="mt-2 text-sm text-[#5A6A80]">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-[10px] bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-[#0B1220]">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-[#5A6A80]">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-[10px] bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8]"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-[10px] border border-[#CBD5E1] bg-white px-4 py-2 text-sm font-medium text-[#0B1220] transition-colors hover:bg-[#F1F5F9]"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Onam Security: cloud, SaaS and code security with an AI security analyst" },
      {
        name: "description",
        content:
          `Onam Security: CSPM, CIEM, DSPM, workload, SaaS and code security on one security graph across AWS, Azure, GCP and more, with ${AI_PRODUCT}, your AI security analyst.`,
      },
      { name: "author", content: "Onam Security" },
      { name: "theme-color", content: "#FFFFFF" },
      // Emitted only when a token is configured — an empty content attribute
      // reads to Google as a failed verification.
      ...(GSC_VERIFICATION
        ? [{ name: "google-site-verification", content: GSC_VERIFICATION }]
        : []),
      {
        property: "og:title",
        content: "Onam Security: cloud, SaaS and code security with an AI security analyst",
      },
      {
        property: "og:description",
        content:
          `Onam Security finds, ranks and gives you a fix prompt for cloud, SaaS and code risks across AWS, Azure, GCP, OCI, Alibaba, IBM and Kubernetes, with ${AI_PRODUCT}, the AI SOC that fixes with your approval.`,
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Onam" },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:image", content: `${SITE_URL}/og-image.png` },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@onamsecurity" },
      { name: "twitter:image", content: `${SITE_URL}/og-image.png` },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "Onam Security: Blog & Learn",
        href: `${SITE_URL}/rss.xml`,
      },
      // /favicon.ico is also the only icon non-HTML routes get (a PDF under
      // /brochures, /whitepapers, …), so it has to carry the True North mark too.
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap",
      },
    ],
    // Consent-free providers only (Plausible). GA4 is cookie-setting, so it is
    // injected client-side after opt-in by ConsentBanner — never from here.
    scripts: analyticsScripts(),
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* NLB terminates TLS at L4, so the server can't distinguish http from https
            to issue a 301 — redirect client-side, scoped to our hostnames only so the
            platform app on the raw ELB hostname is unaffected. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){var h=location.hostname;if((h==="onamsecurity.com"||h==="www.onamsecurity.com")&&(location.protocol!=="https:"||h==="onamsecurity.com"))location.replace("https://www.onamsecurity.com"+location.pathname+location.search+location.hash)})();',
          }}
        />
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <Outlet />
      <TalkToUs />
      <ConsentBanner />
    </QueryClientProvider>
  );
}
