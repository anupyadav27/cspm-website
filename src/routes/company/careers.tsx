import { createFileRoute } from "@tanstack/react-router";
import { MapPin, ArrowRight, Rocket } from "@/components/site/icons";
import { SiteLayout } from "@/components/site/SiteLayout";
import { seo } from "@/lib/seo";
import { Backdrop } from "@/components/site/system";
import { AI_PRODUCT } from "@/data/ai-product";

export const Route = createFileRoute("/company/careers")({
  head: () =>
    seo({
      title: "Careers at Onam Security",
      description:
        `Open roles at Onam, a small company building Onam Security (cloud, SaaS and code security) and ${AI_PRODUCT}, the AI security analyst.`,
      path: "/company/careers",
    }),
  component: CareersPage,
});

const roles = [
  { title: "Senior Security Researcher", team: "Research", location: "Remote", blurb: "Own new rule content across AWS, Azure, GCP, OCI, and Kubernetes. Publish research the community respects." },
  { title: "Cloud Detection Engineer", team: "Detection", location: "Remote", blurb: "Build MITRE-mapped detections against cloud-control-plane and identity telemetry at scale." },
  { title: "Full-Stack Engineer, Platform", team: "Engineering", location: "Remote", blurb: "React 19, TypeScript, Postgres, and a graph engine that models the entire cloud." },
  { title: "Developer Advocate", team: "DevRel", location: "Remote", blurb: "Write the docs, code the demos, ship the workshops. Be a bridge between practitioners and product." },
];


function CareersPage() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden border-b border-[#E5E9F0] bg-white">
        <Backdrop tone="light" color="#7C3AED" pattern="grid" icon={Rocket} />
        <div className="relative max-w-5xl mx-auto px-6 pt-20 pb-16 md:pt-28 md:pb-20 text-center">
          <div className="text-xs font-bold uppercase tracking-[0.2em] text-[#5A6A80]">Careers</div>
          <h1 className="mt-5 font-display font-black text-[#0B1220] text-4xl md:text-5xl lg:text-[56px] tracking-tight leading-[1.05]">
            Work on Onam
          </h1>
          <p className="mt-6 text-lg text-[#475569] max-w-2xl mx-auto leading-relaxed">
            Onam is a small company led by its founder, Anup Yadav, with Poonam Yadav as Head of Engineering. We build
            Onam Security (cloud, SaaS and code security) and {AI_PRODUCT}, our AI security analyst. Most of
            the work is remote.
          </p>
        </div>
      </section>

      <section className="bg-[#F7F9FC] border-b border-[#E5E9F0] py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h2 className="font-display font-bold text-[#0B1220] text-3xl md:text-4xl tracking-tight">Roles we hire for</h2>
              <p className="mt-3 text-[#475569] max-w-2xl">We hire a few people at a time. If one of these fits you, write to us and say what you would want to work on.</p>
            </div>
            <p className="text-sm text-[#5A6A80]">Don't see your role? Email <a href="mailto:hello@onamsecurity.com" className="text-[#2563EB] font-semibold hover:underline">hello@onamsecurity.com</a>.</p>
          </div>
          <div className="mt-10 space-y-3">
            {roles.map((r) => (
              <div key={r.title} className="bg-white border border-[#E5E9F0] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,24,40,.04)] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-display font-bold text-[#0B1220] text-lg">{r.title}</h3>
                    <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-[#F1F5F9] text-[#475569] border border-[#E5E9F0]">{r.team}</span>
                  </div>
                  <p className="mt-2 text-sm text-[#475569] leading-relaxed max-w-2xl">{r.blurb}</p>
                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6A80]">
                    <MapPin className="w-3.5 h-3.5" /> {r.location}
                  </div>
                </div>
                <a
                  href={`mailto:hello@onamsecurity.com?subject=Application%3A%20${encodeURIComponent(r.title)}`}
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-[10px] px-4 py-2.5 text-sm font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] shadow-[0_1px_2px_rgba(16,24,40,.06),0_4px_10px_rgba(37,99,235,.20)] transition"
                >
                  Apply <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#F7F9FC] py-16 border-y border-[#E3E8F0]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#1D4ED8]">Before you apply</div>
            <h2 className="mt-4 font-display font-extrabold text-[#0B1220] text-3xl md:text-4xl tracking-tight">Read the engineering briefing first</h2>
            <p className="mt-4 text-[#5C6B84] text-lg leading-relaxed">
              The same deck we use internally: what the system is, what you would work on,
              and the problem we have not solved yet. It names an unsolved data-quality
              problem and the fact that we ship no runtime agent, because you would find both in
              week one anyway.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="/careers/Onam-Engineering-Briefing.pdf"
                 className="inline-flex items-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition">
                Engineering briefing (PDF)
              </a>
              <a href="/careers/Onam-Engineering-Briefing.html"
                 className="inline-flex items-center gap-2 rounded-[10px] px-5 py-3 text-sm font-semibold bg-white text-[#0B2545] border border-[#D6DEEA] hover:border-[#2563EB] transition">
                Read in the browser
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="font-display font-extrabold text-[#0B1220] text-3xl md:text-4xl tracking-tight">How we work</h2>
          <p className="mt-4 text-[#475569] leading-relaxed">
            We work remotely and mostly in writing, so you get long stretches without meetings. Changes are small and
            reviewed by someone else before they ship. You will own a piece of the product end to end, and you will
            talk to the founder directly.
          </p>
        </div>
      </section>
    </SiteLayout>
  );
}
