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
import { SkipLink } from "../components/site/SkipLink";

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
        <h1 className="text-7xl font-semibold">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-ink">Page not found</h2>
        <p className="mt-2 text-sm text-caption">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-sm bg-action px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-action-hover"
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
        <h1 className="text-xl font-semibold tracking-tight text-ink">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-caption">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-sm bg-action px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-action-hover"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-sm border border-line bg-white px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-paper-2"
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
      // /brochures, /whitepapers, …), so it has to carry the compass mark too.
      { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      // Field Ledger fonts are self-hosted (public/fonts, @font-face in styles.css). The text face and the
      // display face (every H1, usually the LCP element) are preloaded, so the H1 does not reflow when the
      // display face swaps in (phase 2 round 2: home CLS 0.19 at 1440 without it). The mono face loads on use.
      {
        rel: "preload",
        href: "/fonts/schibsted-grotesk-latin.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
        fetchPriority: "high",
      },
      {
        rel: "preload",
        href: "/fonts/newsreader-display-latin.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Owner review switches, kept for the browser session and set on <html> (styles.css maps them):
            ?radius=1|2 (corners, default 1), ?type=1|2|3 (fonts, default 1), ?hue=1|2|3 (dark and accent hue, default 1). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){var d=document.documentElement,o={radius:["1","2"],type:["1","2","3"],hue:["1","2","3"]};for(var k in o){var v="1";try{var q=new URLSearchParams(location.search).get(k);if(o[k].indexOf(q)>-1)sessionStorage.setItem("onam-"+k,q);v=sessionStorage.getItem("onam-"+k)||"1"}catch(e){}d.setAttribute("data-"+k,v)}})();',
          }}
        />
        {/* NLB terminates TLS at L4, so the server can't distinguish http from https
            to issue a 301 — redirect client-side, scoped to our hostnames only so the
            platform app on the raw ELB hostname is unaffected. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){var h=location.hostname;if((h==="onamsecurity.com"||h==="www.onamsecurity.com")&&(location.protocol!=="https:"||h==="onamsecurity.com"))location.replace("https://www.onamsecurity.com"+location.pathname+location.search+location.hash)})();',
          }}
        />
        {/* Site backgrounds (direction E3, styles.css): a band's scene loads only once the band is near the viewport,
            marked [data-bg-in]. Without IntersectionObserver every band is marked at once. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              '(function(){try{var io="IntersectionObserver"in window?new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.setAttribute("data-bg-in","");io.unobserve(x.target)}})},{rootMargin:"600px 0px"}):null;var seen=new WeakSet(),scan=function(){document.querySelectorAll("[data-band]").forEach(function(b){if(!seen.has(b)){seen.add(b);if(io)io.observe(b);else b.setAttribute("data-bg-in","")}})};new MutationObserver(scan).observe(document.documentElement,{childList:true,subtree:true});scan()}catch(e){}})();',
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
      <SkipLink />
      {/* Consent strip next in the DOM, so keyboard users reach it second (SPEC 5.3). */}
      <ConsentBanner />
      <Outlet />
      <TalkToUs />
    </QueryClientProvider>
  );
}
