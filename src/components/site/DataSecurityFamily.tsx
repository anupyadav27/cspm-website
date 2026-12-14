import { Link } from "@tanstack/react-router";
import { ArrowRight, Database, HardDrive, Lock } from "@/components/site/icons";
import { cn } from "@/lib/utils";

/**
 * "Three pages, one data picture" — shown on /platform/data-security,
 * /platform/database-security and /platform/encryption so a reader on any of
 * the three can see what the other two answer and what passes between them.
 * Every line here is grounded in what the datasec, database-security and
 * encryption-security engines exchange in code.
 */

type Key = "data-security" | "database-security" | "encryption";

const members: {
  key: Key;
  href: "/platform/data-security" | "/platform/database-security" | "/platform/encryption";
  icon: typeof Database;
  color: string;
  name: string;
  asks: string;
  covers: string;
  gives: string;
}[] = [
  {
    key: "data-security",
    href: "/platform/data-security",
    icon: Database,
    color: "#8A5A00",
    name: "DSPM: Data Security",
    asks: "What data do we hold, where, and how exposed is it?",
    covers: "Every kind of store: buckets, databases, warehouses, streams, Kubernetes secrets.",
    gives:
      "Labels (PII, PHI, PCI, financial, confidential), public and cross-account exposure, lineage.",
  },
  {
    key: "database-security",
    href: "/platform/database-security",
    icon: HardDrive,
    color: "#F2A37F",
    name: "Database Security",
    asks: "Is each database hardened, private, audited and backed up?",
    covers: "Managed and self-hosted databases, down to CIS benchmarks for the engine itself.",
    gives:
      "A posture score per database across access, encryption, network, audit, backup and configuration, ranked higher where DSPM found sensitive data.",
  },
  {
    key: "encryption",
    href: "/platform/encryption",
    icon: Lock,
    color: "#8A5A00",
    name: "Encryption & Keys",
    asks: "Is it encrypted, with a key we control, and who does the key let in?",
    covers: "KMS keys, vaults, certificates and secrets managers across every cloud.",
    gives: "Coverage, key-policy reach, rotation and drift — and sensitive stores on weak keys.",
  },
];

export function DataSecurityFamily({ current }: { current: Key }) {
  return (
    <section id="data-family" className="py-20 border-b border-line bg-surface">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-brand-hover">
            Three pages, one data picture
          </div>
          <h2 className="mt-5 font-display font-semibold text-ink text-3xl md:text-4xl tracking-tight">
            DSPM, Database Security and Encryption share one scan
          </h2>
          <p className="mt-4 text-body leading-relaxed">
            They answer different questions about the same data. DSPM decides what is sensitive; the
            other two use that label to rank what they find.
          </p>
        </div>
        <div className="mt-10 grid md:grid-cols-3 gap-4">
          {members.map((m) => {
            const Icon = m.icon;
            const here = m.key === current;
            return (
              <div
                key={m.key}
                className={cn(
                  "bg-white rounded-sm p-6 border flex flex-col",
                  here
                    ? "border-brand "
                    : "border-line",
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl grid place-items-center shrink-0"
                    style={{ backgroundColor: `color-mix(in srgb, ${m.color} 14%, #FFFFFF)` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: m.color }} />
                  </div>
                  <div className="font-display font-semibold text-ink">{m.name}</div>
                  {here && (
                    <span className="ml-auto text-xs font-semibold uppercase tracking-widest text-brand">
                      You are here
                    </span>
                  )}
                </div>
                <p className="mt-4 text-ink font-semibold leading-snug">{m.asks}</p>
                <dl className="mt-3 space-y-2 text-sm text-body leading-relaxed flex-1">
                  <div>
                    <dt className="inline font-semibold text-ink">Covers: </dt>
                    <dd className="inline">{m.covers}</dd>
                  </div>
                  <div>
                    <dt className="inline font-semibold text-ink">Gives you: </dt>
                    <dd className="inline">{m.gives}</dd>
                  </div>
                </dl>
                {!here && (
                  <Link
                    to={m.href}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:gap-2.5 transition-all"
                  >
                    Go to {m.name} <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-8 text-center text-sm text-caption">
          How the labels pass between them is set out in the{" "}
          <Link
            to="/docs/$"
            params={{ _splat: "dspm/overview" }}
            className="ledger-link font-semibold"
          >
            DSPM documentation
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
