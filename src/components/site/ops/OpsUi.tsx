/**
 * Onam AI — status badges and ILLUSTRATIVE workspace mockups.
 *
 * Every mockup here is drawn in HTML from the UX specification (docs/04 §2, §3.6, §4) and
 * the workspace's real navigation (apps/workspace Nav.tsx). They are NOT screenshots and
 * must always render inside <IllustrativeFrame>, which labels them as such. All values are
 * sample data — no figure here describes a real customer, and none is a product claim.
 */
import type { ReactNode } from "react";
import { OPS_STATUS, type OpsStatus } from "@/data/operations";
import { AI_PRODUCT } from "@/data/ai-product";
import { AgentMark } from "@/components/site/icons";

export function StatusBadge({ status, className = "" }: { status: OpsStatus; className?: string }) {
  const s = OPS_STATUS[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 text-[12px] font-semibold uppercase tracking-wider whitespace-nowrap ${className}`}
      style={{ color: s.fg, backgroundColor: s.bg, borderColor: s.border }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: s.fg }} aria-hidden />
      {s.label}
    </span>
  );
}

export function IllustrativeFrame({
  title,
  caption,
  children,
}: {
  title: string;
  caption: string;
  children: ReactNode;
}) {
  return (
    <figure className="min-w-0 rounded-sm border border-line bg-white overflow-hidden">
      <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden />
        <span className="h-2.5 w-2.5 rounded-full bg-line" aria-hidden />
        <span className="ml-2 truncate text-[12px] font-semibold text-ink">{title}</span>
        <span className="ml-auto shrink-0 rounded border border-dashed border-line-strong px-1.5 py-0.5 text-[12px] font-semibold uppercase tracking-widest text-caption">
          Illustrative · sample data
        </span>
      </div>
      <div
        className="overflow-x-auto"
        role="img"
        tabIndex={0}
        data-scroll-region=""
        aria-label={`${title}: illustrative mockup with sample data. ${caption}`}
      >
        <div aria-hidden="true">{children}</div>
      </div>
      <figcaption className="border-t border-line bg-surface px-4 py-2.5 text-xs leading-relaxed text-caption">
        {caption} Illustrative mockup drawn from the design specification with sample data, not a
        screenshot of a customer environment.
      </figcaption>
    </figure>
  );
}

/** An AI reply's avatar: the agent field mark (never the Onam logo, owner rule 12 Dec 2026). `label` names the agent. */
function AgentDot({ color, label }: { color: string; label: string }) {
  return (
    <span
      className="grid h-6 w-6 shrink-0 place-items-center rounded-sm text-white"
      style={{ backgroundColor: color }}
      title={label}
      aria-hidden
    >
      <AgentMark className="h-4 w-4" strokeWidth={1.75} />
    </span>
  );
}

const NAV: { section: string; items: { label: string; count?: number; active?: boolean }[] }[] = [
  {
    section: "Needs you",
    items: [{ label: "Home" }, { label: "Approvals", count: 2 }, { label: "Inbox" }],
  },
  {
    section: "Ask",
    items: [{ label: "Chat", active: true }, { label: "Assets" }, { label: "Agents" }],
  },
  {
    section: "Run",
    items: [{ label: "Tasks", count: 1 }, { label: "Workflows" }, { label: "Reports" }],
  },
  {
    section: "Govern",
    items: [{ label: "Knowledge" }, { label: "Activity" }, { label: "Settings" }],
  },
];

/** Workspace: navigation · conversation with per-agent replies · context panel. */
export function WorkspaceMock() {
  return (
    <div className="grid min-w-[340px] text-[12.5px] md:grid-cols-[150px_1fr] lg:grid-cols-[150px_1fr_220px]">
      <aside
        aria-label="Example workspace navigation"
        className="hidden border-r border-line bg-surface p-3 md:block"
      >
        <div className="mb-3 text-[11px] font-semibold text-ink">{AI_PRODUCT}</div>
        {NAV.map((g) => (
          <div key={g.section} className="mb-3">
            <div className="mb-1 text-[9.5px] font-semibold uppercase tracking-widest text-caption">
              {g.section}
            </div>
            {g.items.map((i) => (
              <div
                key={i.label}
                className={`flex items-center justify-between rounded-md px-2 py-1 ${i.active ? "bg-brand-tint font-semibold text-brand-hover" : "text-body"}`}
              >
                <span>{i.label}</span>
                {i.count ? (
                  <span className="rounded-sm bg-brand px-1.5 text-[9.5px] font-semibold text-white">
                    {i.count}
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        ))}
      </aside>

      <div className="space-y-3 p-4">
        <div className="border-b border-line pb-2">
          <div className="font-semibold text-ink"># Exposed production assets</div>
          <div className="text-[11px] text-caption">
            Agents in this conversation: Asset · Security
          </div>
        </div>
        <div className="ml-auto max-w-[85%] rounded-xl rounded-tr-sm bg-brand px-3 py-2 text-white">
          Which production assets are reachable from the internet, and which of them have critical
          findings?
        </div>
        <PlanMock compact />
        <div
          className="rounded-xl border border-line border-l-[3px] bg-white p-3"
          style={{ borderLeftColor: "#084A50" }}
        >
          <div className="mb-1 flex items-center gap-2">
            <AgentDot color="#084A50" label="As" />
            <span className="font-semibold text-ink">Asset Agent</span>
            <span className="text-[10.5px] text-caption">discover_assets · 214 rows</span>
          </div>
          <p className="text-ink">
            214 production assets in the selected accounts; 9 are classified as crown jewels.
          </p>
        </div>
        <div
          className="rounded-xl border border-line border-l-[3px] bg-white p-3"
          style={{ borderLeftColor: "#084A50" }}
        >
          <div className="mb-1 flex items-center gap-2">
            <AgentDot color="#084A50" label="Se" />
            <span className="font-semibold text-ink">Security Agent</span>
            <span className="text-[10.5px] text-caption">query_findings · 12 rows</span>
          </div>
          <p className="text-ink">
            <strong className="text-ink">12 of them</strong> carry a critical finding. The top
            three allow SSH from 0.0.0.0/0.{" "}
            <span className="cursor-default rounded bg-brand-tint px-1 font-mono text-[11px] text-brand-hover">
              evidence E-101
            </span>
          </p>
          <div className="mt-2 rounded-lg border border-line bg-medium-tint px-2.5 py-1.5 text-[11.5px] text-medium">
            1 recommended change · approval required ·{" "}
            <span className="font-semibold underline">Review</span>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-caption">
          <span className="flex-1">Ask the agents… (@Security to target one)</span>
          <span className="rounded-md bg-brand px-2 py-0.5 text-[11px] font-semibold text-white">
            Send
          </span>
        </div>
      </div>

      <aside
        aria-label="Example context panel"
        className="hidden border-l border-line bg-surface p-3 lg:block"
      >
        <div className="mb-2 flex flex-wrap gap-1 text-[10.5px] font-semibold">
          {["Context", "Assets", "Tasks", "Evidence"].map((t, i) => (
            <span
              key={t}
              className={`rounded px-1.5 py-0.5 ${i === 0 ? "bg-night text-white" : "text-caption"}`}
            >
              {t}
            </span>
          ))}
        </div>
        <div className="space-y-1.5 text-[11.5px]">
          {[
            ["Assets in scope", "214"],
            ["Critical findings", "12"],
            ["Owner unknown", "61"],
            ["As of", "last scan"],
          ].map(([k, v]) => (
            <div
              key={k}
              className="flex justify-between border-b border-dashed border-line pb-1"
            >
              <span className="text-caption">{k}</span>
              <span className="font-semibold text-ink">{v}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 text-[9.5px] font-semibold uppercase tracking-widest text-caption">
          Evidence
        </div>
        {["E-101 findings", "E-102 inventory"].map((e) => (
          <div key={e} className="mt-1 font-mono text-[11px] text-brand-hover">
            ▸ {e}
          </div>
        ))}
        <div className="mt-3 text-[9.5px] font-semibold uppercase tracking-widest text-caption">
          Run
        </div>
        <div className="mt-1 text-[11px] text-body">2 steps · 1 wave · complete</div>
      </aside>
    </div>
  );
}

const PLAN_STEPS = [
  {
    n: 1,
    agent: "Asset",
    color: "#084A50",
    skill: "discover_assets",
    result: "214",
    state: "done",
  },
  {
    n: 2,
    agent: "Security",
    color: "#084A50",
    skill: "query_findings",
    result: "12",
    state: "done",
  },
  {
    n: 3,
    agent: "Security",
    color: "#084A50",
    skill: "recommend_remediation",
    result: "1",
    state: "done",
  },
  {
    n: 4,
    agent: "Automation",
    color: "#084A50",
    skill: "build_change_artifact",
    result: "None",
    state: "waiting",
  },
] as const;

/** The plan card: shown before the work runs, updated while it runs (docs/04 §1). */
export function PlanMock({ compact = false }: { compact?: boolean }) {
  const steps = compact ? PLAN_STEPS.slice(0, 2) : PLAN_STEPS;
  return (
    <div
      className={`rounded-xl border border-line bg-brand-tint ${compact ? "p-2.5" : "min-w-[320px] p-4"}`}
    >
      <div className="mb-2 flex items-center justify-between text-[10.5px] font-semibold uppercase tracking-widest text-brand-hover">
        <span>Plan · {steps.length} steps</span>
        <span className="text-caption normal-case tracking-normal font-medium">
          {compact ? "complete" : "paused for approval"}
        </span>
      </div>
      <ol className="space-y-1.5">
        {steps.map((s) => (
          <li
            key={s.n}
            className="flex items-center gap-2 rounded-lg bg-white px-2 py-1.5 text-[12px]"
          >
            <span
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold ${s.state === "done" ? "bg-pass-tint text-pass" : "bg-medium-tint text-medium"}`}
            >
              {s.state === "done" ? "✓" : "…"}
            </span>
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: s.color }}
              aria-hidden
            />
            <span className="font-semibold text-ink">{s.agent}</span>
            <span className="truncate font-mono text-[11px] text-caption">{s.skill}</span>
            <span className="ml-auto font-mono text-[11px] font-semibold text-ink">
              {s.result}
            </span>
          </li>
        ))}
      </ol>
      {!compact && (
        <div className="mt-2 text-[11.5px] text-body">
          Step 4 changes the cloud, so the plan stops here until a person approves it.
        </div>
      )}
    </div>
  );
}

/** Evidence card — docs/04 §3.6. */
export function EvidenceMock() {
  const rows: [string, ReactNode][] = [
    ["Claim", "12 production assets carry a critical finding"],
    ["Agent", "Security Agent · L1"],
    [
      "Skill",
      <span key="s" className="font-mono">
        query_findings v1.0
      </span>,
    ],
    [
      "Tool",
      <span key="t" className="font-mono">
        inventory.query
      </span>,
    ],
    [
      "Query",
      <span key="q" className="font-mono text-brand-hover">
        Q-example · show query
      </span>,
    ],
    ["Rows", "12 of 12 (not truncated)"],
    [
      "As of",
      <span key="a" className="font-mono">
        sample time · scan example
      </span>,
    ],
    ["Source", "security findings · inventory"],
  ];
  return (
    <div className="min-w-[320px] p-4">
      <div className="rounded-xl border border-line">
        <div className="flex items-center justify-between border-b border-line bg-surface px-3 py-2 text-[11px] font-semibold uppercase tracking-widest text-ink">
          <span>Evidence E-101</span>
          <span className="font-medium normal-case tracking-normal text-caption">copy</span>
        </div>
        <dl className="divide-y divide-line text-[12.5px]">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[72px_1fr] gap-2 px-3 py-1.5">
              <dt className="text-caption">{k}</dt>
              <dd className="text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex justify-end gap-2 border-t border-line px-3 py-2 text-[11.5px]">
          <span className="rounded-md border border-line px-2 py-0.5 text-ink">
            Re-run
          </span>
          <span className="rounded-md border border-line px-2 py-0.5 text-ink">
            Open
          </span>
        </div>
      </div>
    </div>
  );
}

/** Approval card — diff first, never prose first (docs/04 §3.6). */
export function ApprovalMock() {
  return (
    <div className="min-w-[340px] p-4">
      <div className="rounded-xl border-2 border-line bg-white">
        <div className="flex items-center justify-between border-b border-line bg-high-tint px-3 py-2">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-high">
            Approval required
          </span>
          <span className="rounded-sm bg-high px-2 py-0.5 text-[10px] font-semibold text-white">
            HIGH
          </span>
        </div>
        <div className="space-y-2.5 px-3 py-3 text-[12.5px]">
          <div>
            <div className="font-semibold text-ink">
              Restrict SSH ingress: sg-example · prod-web-tier
            </div>
            <div className="text-[11px] text-caption">
              Requested by Automation planner · task T-example
            </div>
          </div>
          <Block title="Change">
            <div className="rounded-md bg-night px-2.5 py-1.5 font-mono text-[11.5px] leading-relaxed">
              <div className="text-critical-on-dark">- 0.0.0.0/0 tcp/22</div>
              <div className="text-pass-on-dark">+ 10.20.0.0/16 tcp/22</div>
            </div>
          </Block>
          <Block title="Blast radius">
            4 instances · 1 auto-scaling group · 2 business services
            <div className="text-medium">
              ⚠ 2 SSH sessions from outside 10.20.0.0/16 in the last 24h
            </div>
          </Block>
          <Block title="Why">
            Critical finding F-example · on a path to a crown-jewel database · evidence E-101
          </Block>
          <Block title="Rollback">
            Restore the previous rule · pre-state captured · reversible
          </Block>
          <div className="text-[11px] text-caption">
            Bound to change hash (sample) · expires in 7 days · target re-checked before execution
          </div>
        </div>
        <div className="flex flex-wrap gap-2 border-t border-line px-3 py-2.5 text-[12px] font-semibold">
          <span className="rounded-md bg-pass px-2.5 py-1 text-white">Approve</span>
          <span className="rounded-md border border-line px-2.5 py-1 text-ink">
            Reject
          </span>
          <span className="rounded-md border border-line px-2.5 py-1 text-ink">
            Modify
          </span>
          <span className="rounded-md border border-line px-2.5 py-1 text-ink">
            Simulate
          </span>
        </div>
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-0.5 text-[9.5px] font-semibold uppercase tracking-widest text-caption">
        {title}
      </div>
      <div className="text-ink">{children}</div>
    </div>
  );
}

const AUDIT_ROWS = [
  ["14:02:11", "you", "conversation.started", "None", "Low"],
  ["14:02:13", "Coordinator", "plan.created", "4 steps", "Low"],
  ["14:02:19", "Asset Agent", "tool.called · inventory.query", "214 rows", "Low"],
  ["14:02:27", "Security Agent", "tool.called · inventory.query", "12 rows", "Low"],
  ["14:07:40", "Automation planner", "approval.requested", "sg-example", "High"],
  ["14:21:05", "you", "approval.approved", "hash (sample)", "High"],
] as const;

/** Activity / audit — append-only record with chain verification (docs/04 §4.9). */
export function AuditMock() {
  return (
    <div className="min-w-[560px] p-4">
      <div className="mb-2 flex items-center gap-2 rounded-lg border border-line bg-pass-tint px-3 py-1.5 text-[12px] text-pass">
        <span className="font-semibold">Hash chain:</span> intact, no record edited or removed
      </div>
      <table className="w-full text-left text-[12px]">
        <thead className="text-[10px] uppercase tracking-widest text-caption">
          <tr>
            <th className="py-1.5 pr-3 font-semibold">Time</th>
            <th className="py-1.5 pr-3 font-semibold">Actor</th>
            <th className="py-1.5 pr-3 font-semibold">Event</th>
            <th className="py-1.5 pr-3 font-semibold">Target</th>
            <th className="py-1.5 font-semibold">Risk</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {AUDIT_ROWS.map((r) => (
            <tr key={r[0] + r[2]}>
              <td className="py-1.5 pr-3 font-mono text-caption">{r[0]}</td>
              <td className="py-1.5 pr-3 text-ink">{r[1]}</td>
              <td className="py-1.5 pr-3 font-mono text-[11px] text-ink">{r[2]}</td>
              <td className="py-1.5 pr-3 text-body">{r[3]}</td>
              <td className="py-1.5">
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${r[4] === "High" ? "bg-high-tint text-high" : "bg-paper-2 text-body"}`}
                >
                  {r[4]}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A block diagram from public/diagrams. The SVGs carry their own light background, so they read in either theme. */
export function DiagramFigure({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption: string;
}) {
  return (
    <figure className="min-w-0 rounded-sm border border-line bg-white p-3 md:p-4">
      <a
        href={src}
        target="_blank"
        rel="noopener"
        className="block overflow-x-auto"
        title="Open full size"
      >
        <img src={src} alt={alt} loading="lazy" className="h-auto w-full min-w-[560px]" />
      </a>
      <figcaption className="mt-2 px-1 text-xs leading-relaxed text-caption">
        {caption}
      </figcaption>
    </figure>
  );
}

/** Small section shell shared by the two Onam AI pages. */
export function OpsSection({
  id,
  eyebrow,
  title,
  intro,
  tint = false,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  tint?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 border-b border-line py-16 md:py-20 ${tint ? "bg-surface" : "bg-white"}`}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-3xl">
          <div className="text-xs font-semibold uppercase tracking-widest text-brand">
            {eyebrow}
          </div>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-[1.12] tracking-tight text-ink md:text-4xl">
            {title}
          </h2>
          {intro ? (
            <div className="mt-4 text-base leading-relaxed text-body">{intro}</div>
          ) : null}
        </div>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}
