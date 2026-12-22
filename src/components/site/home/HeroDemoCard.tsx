import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  AgentMark,
  ApprovalMark,
  ArrowRightGlyph,
  CheckGlyph,
  ClockMark,
  CloudAccountMark,
  DataStoreMark,
  EvidenceMark,
  FixMark,
  IdentityMark,
  PauseGlyph,
  PlayGlyph,
  ReplayGlyph,
  RepositoryMark,
  RoleMark,
  SaasTenantMark,
  TerminalMark,
  TicketMark,
  WarningGlyph,
  WorkloadMark,
  type FieldMark,
} from "@/components/site/icons";
import { cn } from "@/lib/utils";
import { HERO_COPY as C, HERO_RUN_SECONDS, HERO_STORY, LANE3_STATUS } from "@/data/hero-demo";

/**
 * Homepage hero demo card (HERO-SPEC.md; round-2 hero re-tokened per BRAND-IDENTITY-DIRECTION.md section 8):
 * structure, frames and card sizes kept (1200 x 376 desktop, 720 x 520 tablet, 343 wide phone); tokens are the
 * Field Ledger night set, icons the field marks, 2 px corners, 1 px rules and no shadow.
 *
 * One run of about 21 s when half the card is in view, then it holds the end frame (F17). The animated scene is
 * aria-hidden; the story is read from an ordered list. Two copies are server-rendered: the animated one starts at
 * F0, the still one shows F17 and is what reduced motion and no-JS readers see (CSS decides, so there is no flash
 * of the wrong frame). Only Pause/Play/Replay, and on phones the lane tabs after the run, are real controls.
 */

// ---------------------------------------------------------------- clock
function useDemoClock(enabled: boolean) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [t, setT] = useState(0);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const visible = useRef(false);
  const base = useRef<{ wall: number; t: number } | null>(null);
  const tRef = useRef(0);

  // Start once, when at least half the card is in view; pause off screen.
  useEffect(() => {
    if (!enabled || !ref.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        visible.current = e.intersectionRatio >= 0.5;
        if (visible.current) setStarted(true);
      },
      { threshold: [0, 0.5, 1] },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [enabled]);

  useEffect(() => {
    if (!enabled || !started || paused) return;
    let raf = 0;
    base.current = null;
    const tick = (now: number) => {
      const running = visible.current && document.visibilityState === "visible";
      if (!running) {
        base.current = null;
      } else {
        if (!base.current) base.current = { wall: now, t: tRef.current };
        const next = Math.min(HERO_RUN_SECONDS, base.current.t + (now - base.current.wall) / 1000);
        // Re-render at 0.1 s steps only.
        const q = Math.floor(next * 10) / 10;
        if (q !== tRef.current) {
          tRef.current = q;
          setT(q);
        }
        if (next >= HERO_RUN_SECONDS) return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [enabled, started, paused]);

  const ended = t >= HERO_RUN_SECONDS;
  const toggle = useCallback(() => {
    if (tRef.current >= HERO_RUN_SECONDS) {
      tRef.current = 0;
      setT(0);
      setPaused(false);
      setStarted(true);
      return;
    }
    setPaused((p) => !p);
  }, []);
  return { ref, t, paused, ended, toggle };
}

// ---------------------------------------------------------------- small parts
function Tag({ tone, children, icon: Icon }: { tone: "accent" | "pass" | "critical" | "wait" | "muted"; children: ReactNode; icon?: FieldMark }) {
  const cls = {
    accent: "border-brand-on-dark/50 text-brand-on-dark",
    pass: "border-pass-on-dark/50 text-pass-on-dark",
    critical: "border-critical-on-dark/60 text-critical-on-dark",
    wait: "border-medium-on-dark/60 text-medium-on-dark",
    muted: "border-night-line text-on-night-muted",
  }[tone];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-xs border px-1.5 py-px text-xs font-semibold leading-[18px]", cls)}>
      {Icon && <Icon size={12} />}
      {children}
    </span>
  );
}

function Status({ done, label }: { done: boolean; label?: string }) {
  return done ? (
    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-pass-on-dark">
      <CheckGlyph size={12} /> {label ?? C.done}
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-on-dark">
      <ClockMark size={12} className="motion-safe:animate-pulse" /> {C.running}
    </span>
  );
}

function Slot() {
  return (
    <div className="flex h-11 items-center rounded-xs border border-dashed border-night-line px-3 text-[13px] text-on-night-muted">
      {C.waiting}
    </div>
  );
}

const pop = "motion-safe:animate-[cf-pop_.3s_ease-out_both]";

function LaneHeader({ n, active, done, extra }: { n: 0 | 1 | 2; active: boolean; done: boolean; extra?: ReactNode }) {
  return (
    <div className="flex h-[46px] shrink-0 items-center gap-2.5 border-b border-night-line px-4">
      <span
        className={cn(
          "grid h-5 w-5 shrink-0 place-items-center rounded-xs border text-xs font-semibold",
          // Waiting lanes are marked by a dashed number box (a non-text cue); text keeps full contrast in every state.
          done ? "border-pass-on-dark/60 text-pass-on-dark" : active ? "border-on-night-muted text-on-night" : "border-dashed border-on-night-muted text-on-night-muted",
        )}
      >
        {done ? <CheckGlyph size={12} /> : n + 1}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-xs font-semibold uppercase tracking-wider text-on-night">{C.laneTitles[n]}</div>
        <div className="flex items-center gap-2 truncate text-[13px] text-on-night-muted">
          {C.products[n]}
          {n > 0 && <Tag tone="accent">{LANE3_STATUS}</Tag>}
        </div>
      </div>
      {extra}
    </div>
  );
}

// ---------------------------------------------------------------- lanes
const HOP_ICON: Record<string, FieldMark> = { workload: WorkloadMark, role: RoleMark, data: DataStoreMark };
const CHIP_ICON: FieldMark[] = [CloudAccountMark, SaasTenantMark, RepositoryMark];

function Lane1({ t }: { t: number }) {
  const closed = t >= 19.4;
  if (t < 2.2) {
    return (
      <div className="flex flex-col gap-2 p-4 md:max-lg:p-3">
        {C.chips.map((c, i) => {
          const Icon = CHIP_ICON[i];
          const lit = t >= 0.6 + i * 0.4;
          return (
            <div
              key={c}
              className={cn(
                "flex h-11 items-center gap-2.5 rounded-xs border px-3 text-sm transition-colors duration-300 md:max-lg:h-9",
                lit ? "border-brand-on-dark/50 text-on-night" : "border-night-line text-on-night-muted",
              )}
            >
              <Icon size={16} className={lit ? "text-brand-on-dark" : ""} />
              <span className="flex-1">{c}</span>
              {lit && <CheckGlyph size={14} className={cn("text-brand-on-dark", pop)} />}
            </div>
          );
        })}
        {t >= 1.8 && <p className={cn("mt-1 text-[13px] text-on-night-muted", pop)}>{C.scanned}</p>}
      </div>
    );
  }
  return (
    <div className="p-4 md:max-lg:p-3">
      <div className="rounded-xs border border-night-line bg-night p-3 md:max-lg:p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-sm font-semibold text-on-night">{C.finding}</span>
          {t >= 4 &&
            (closed ? (
              <Tag tone="pass" icon={CheckGlyph}>{C.closed}</Tag>
            ) : (
              <span className={pop}><Tag tone="critical" icon={WarningGlyph}>{C.critical}</Tag></span>
            ))}
        </div>
        <ol className="mt-2.5 flex flex-col gap-1.5">
          {C.hops.map((h, i) => {
            const Icon = HOP_ICON[h.kind];
            const shown = t >= 2.2 + i * 0.6;
            const fixed = closed && i === 0;
            // Red alert border on the crown jewel only while the path is open (round-2 fix: none at F16 and F17).
            const crown = i === 2 && t >= 3.4 && !closed;
            return (
              <li
                key={h.id}
                className={cn(
                  "relative flex h-11 items-center gap-2.5 rounded-xs border px-2.5 transition-opacity duration-300 md:max-lg:h-8",
                  crown ? "border-critical-on-dark/70" : "border-night-line",
                  shown ? "opacity-100" : "opacity-0",
                  // The break in the path after the fix: dashed edge between hop 1 and hop 2.
                  closed && i === 1 && "border-dashed",
                )}
              >
                <Icon size={16} className={fixed ? "text-on-night-muted" : crown ? "text-critical-on-dark" : "text-brand-on-dark"} />
                <div className="min-w-0 flex-1 leading-tight">
                  <div className={cn("truncate text-[13px] font-semibold", fixed ? "text-on-night-muted line-through decoration-1" : "text-on-night")}>{h.label}</div>
                  <div className="truncate font-mono text-xs text-on-night-muted md:max-lg:hidden">{h.id}</div>
                </div>
                {fixed && <Tag tone="pass" icon={CheckGlyph}>{C.fixed}</Tag>}
              </li>
            );
          })}
        </ol>
        {t >= 4 && (
          <p className={cn("mt-2.5 truncate text-[13px] text-on-night-muted md:max-lg:hidden", pop)}>
            {t >= 5 && t < 6 ? (
              <span className="inline-flex items-center gap-1 text-brand-on-dark">
                {C.handoff} <ArrowRightGlyph size={12} />
              </span>
            ) : (
              C.ranked
            )}
          </p>
        )}
      </div>
    </div>
  );
}

const STEP_AT = [6.0, 7.2, 8.4];
const STEP_ICON: FieldMark[] = [EvidenceMark, IdentityMark, TicketMark];

function Lane2({ t, compact }: { t: number; compact?: boolean }) {
  if (t < 6) {
    return (
      <div className="flex flex-col gap-2 p-4 md:max-lg:p-3">
        <Slot />
        <Slot />
        <Slot />
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1.5 p-4 md:max-lg:p-3">
      {C.steps.map((s, i) => {
        if (t < STEP_AT[i]) return <Slot key={s.title} />;
        const done = t >= STEP_AT[i] + 1;
        const Icon = STEP_ICON[i];
        return (
          <div key={s.title} className={cn("flex min-h-11 items-center gap-2.5 rounded-xs border border-night-line px-2.5 py-1 md:max-lg:min-h-9", pop)}>
            <Icon size={16} className="shrink-0 text-brand-on-dark" />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="flex items-center gap-2">
                <span className="truncate text-[13px] font-semibold text-on-night">{s.title}</span>
                {done && s.extra && !compact && <span className="md:max-lg:hidden"><Tag tone="muted">{s.extra}</Tag></span>}
              </div>
              {done && <div className="truncate text-[13px] text-on-night-muted md:max-lg:hidden">{s.line}</div>}
            </div>
            <Status done={done} />
          </div>
        );
      })}
      {t >= 10.6 && (
        <div className={cn("mt-1 rounded-xs border border-brand-on-dark/40 bg-night p-2.5", pop)}>
          <div className="flex items-center gap-2">
            <TerminalMark size={14} className="text-brand-on-dark" />
            <span className="whitespace-nowrap text-[13px] font-semibold text-on-night">{C.insetTitle}</span>
            {/* Fits whole only from 1280 px; between 768 and 1279 px it was cut to "For the developer's ow…". */}
            <span className="truncate text-xs text-on-night-muted md:max-xl:hidden">{C.insetFor}</span>
          </div>
          <p className="mt-1.5 line-clamp-2 font-mono text-xs leading-[18px] text-on-night md:max-lg:hidden">{C.insetPrompt}</p>
        </div>
      )}
    </div>
  );
}

function Lane3({ t }: { t: number }) {
  if (t < 12) {
    return (
      <div className="flex flex-col gap-2 p-4 md:max-lg:p-3">
        <p className="text-[13px] text-on-night-muted">{C.leadIn}</p>
        <Slot />
        <Slot />
      </div>
    );
  }
  const approved = t >= 15;
  const collapsed = t >= 15.6;
  return (
    <div className="flex flex-col gap-1.5 p-4 md:max-lg:p-3 md:max-lg:grid md:max-lg:grid-cols-2 md:max-lg:items-start md:max-lg:gap-3">
      <div className={cn("rounded-xs border p-2.5 transition-colors duration-500", approved && !collapsed ? "border-pass-on-dark/70" : "border-night-line", pop)}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-on-night-muted">
            <FixMark size={12} /> {C.proposed}
          </span>
          {approved ? (
            <Tag tone="pass" icon={ApprovalMark}>{C.approvedTag}</Tag>
          ) : (
            <Tag tone="wait" icon={ClockMark}>{C.waitingApproval}</Tag>
          )}
        </div>
        <div className="mt-1 text-sm font-semibold text-on-night">{C.change}</div>
        {!collapsed && (
          <>
            <div className="mt-1.5 rounded-xs bg-night px-2 py-1 font-mono text-xs leading-[18px]">
              {C.diff.map(([s, l]) => (
                <div key={l} className={s === "+" ? "text-pass-on-dark" : "text-critical-on-dark"}>
                  {s} {l}
                </div>
              ))}
            </div>
            <div className="mt-1.5 flex items-center gap-3 text-xs text-on-night-muted md:max-lg:hidden">
              {C.meta.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </>
        )}
        {t >= 13.4 && !approved && (
          <div className="mt-2 flex gap-2">
            <span className="relative inline-flex h-7 items-center rounded-xs bg-brand px-3 text-xs font-semibold text-white">
              {C.approve}
              {/* The cursor gliding to Approve (F12). */}
              <span className="absolute -right-3 top-3 h-3 w-3 rotate-45 border-l-2 border-t-2 border-on-night motion-safe:animate-[cf-pop_.4s_ease-out_both]" />
            </span>
            <span className="inline-flex h-7 items-center rounded-xs border border-night-line px-3 text-xs font-semibold text-on-night">{C.reject}</span>
          </div>
        )}
        {approved && (
          <div className={cn("mt-2 flex items-center gap-1.5 rounded-xs border border-pass-on-dark/40 px-2 py-1 text-[13px] text-on-night", pop)}>
            <CheckGlyph size={12} className="text-pass-on-dark" /> {C.record}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1.5 empty:hidden">
      {t >= 15.6 && t < 19.4 && (
        <div className={cn("flex h-10 items-center gap-2.5 rounded-xs border border-night-line px-2.5", pop)}>
          <FixMark size={14} className="text-brand-on-dark" />
          <span className="min-w-0 flex-1 truncate text-[13px] font-semibold text-on-night">{t >= 17.4 ? C.applied : C.applying}</span>
          <Status done={t >= 17.4} />
        </div>
      )}
      {t >= 19.4 && (
        <div className={cn("flex items-center gap-3 rounded-xs border border-pass-on-dark/70 bg-pass-on-dark/10 px-3 py-2.5", pop)}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xs border border-pass-on-dark/70 text-pass-on-dark">
            <CheckGlyph size={18} />
          </span>
          <div className="min-w-0">
            <div className="text-xs font-semibold uppercase tracking-wider text-pass-on-dark">{C.focalLabel}</div>
            <div className="text-lg font-semibold leading-tight text-on-night">{C.focalTitle}</div>
            <div className="text-xs text-on-night-muted">{C.undo}</div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- card
function laneOf(t: number): 0 | 1 | 2 {
  return t < 6 ? 0 : t < 12 ? 1 : 2;
}

function Scene({
  t,
  phoneLane,
  controls,
  tabs,
}: {
  t: number;
  phoneLane: 0 | 1 | 2;
  controls?: ReactNode;
  tabs: ReactNode;
}) {
  const done = [t >= 5, t >= 10.6, t >= 19.4];
  const active = [true, t >= 5, t >= 12];
  return (
    <div className="flex h-[520px] flex-col overflow-hidden rounded-xs border border-night-line bg-night-2 text-left md:h-[520px] lg:h-[376px]">
      {/* Window bar */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-night-line pl-4 pr-1">
        <Tag tone="muted">{C.tag}</Tag>
        {controls}
      </div>
      {/* Phone: the lane tabs */}
      {tabs}
      <div aria-hidden="true" className="relative min-h-0 flex-1 md:grid md:grid-cols-2 md:grid-rows-[248px_minmax(0,1fr)] lg:grid-cols-3 lg:grid-rows-1">
        {([0, 1, 2] as const).map((n) => (
          <section
            key={n}
            className={cn(
              "min-h-0 flex-col overflow-hidden md:flex",
              phoneLane === n ? "flex h-full md:h-auto" : "hidden",
              n === 1 && "md:border-l md:border-night-line",
              n === 2 && "md:col-span-2 md:border-t md:border-night-line lg:col-span-1 lg:border-l lg:border-t-0",
            )}
          >
            <div className="hidden md:block">
              <LaneHeader n={n} active={active[n]} done={done[n]} extra={n === 1 ? <span className="hidden items-center gap-1 text-xs text-on-night-muted xl:inline-flex"><AgentMark size={14} className="text-brand-on-dark" aria-hidden /> {C.agent}</span> : undefined} />
            </div>
            <div className="md:hidden flex items-center gap-2 px-4 pt-3 text-[13px] text-on-night-muted">
              <span className="font-semibold text-on-night">{C.products[n]}</span>
              {n > 0 && <Tag tone="accent">{LANE3_STATUS}</Tag>}
            </div>
            {n === 2 && t >= 19.4 && (
              <p className="md:hidden px-4 pt-2 text-xs text-pass-on-dark">{C.phoneClosed}</p>
            )}
            <div className="min-h-0 flex-1">
              {n === 0 ? <Lane1 t={t} /> : n === 1 ? <Lane2 t={t} compact={false} /> : <Lane3 t={t} />}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function PhoneTabs({ current, done, interactive, onPick }: { current: 0 | 1 | 2; done: boolean[]; interactive: boolean; onPick: (n: 0 | 1 | 2) => void }) {
  return (
    <div className="flex shrink-0 border-b border-night-line md:hidden" role={interactive ? "tablist" : undefined} aria-hidden={interactive ? undefined : true}>
      {C.tabs.map((label, i) => {
        const n = i as 0 | 1 | 2;
        const on = current === n;
        const body = (
          <>
            {done[n] ? <CheckGlyph size={12} className="text-pass-on-dark" /> : <span className="text-xs">{n + 1}</span>}
            {label}
          </>
        );
        const cls = cn(
          "flex h-11 flex-1 items-center justify-center gap-1.5 border-b-2 text-[13px] font-semibold",
          on ? "border-brand-on-dark text-on-night" : "border-transparent text-on-night-muted",
        );
        return interactive ? (
          <button key={label} type="button" role="tab" aria-selected={on} className={cls} onClick={() => onPick(n)}>
            {body}
          </button>
        ) : (
          <span key={label} className={cls}>
            {body}
          </span>
        );
      })}
    </div>
  );
}

function AnimatedCard() {
  const { ref, t, paused, ended, toggle } = useDemoClock(true);
  const [picked, setPicked] = useState<0 | 1 | 2 | null>(null);
  useEffect(() => {
    if (!ended) setPicked(null);
  }, [ended]);
  const lane = ended && picked !== null ? picked : laneOf(t);
  const label = ended ? C.replay : paused ? C.play : C.pause;
  const Icon = ended ? ReplayGlyph : paused ? PlayGlyph : PauseGlyph;
  return (
    <div ref={ref}>
      <Scene
        t={t}
        phoneLane={lane}
        tabs={<PhoneTabs current={lane} done={[t >= 5, t >= 10.6, t >= 19.4]} interactive={ended} onPick={setPicked} />}
        controls={
          <button
            type="button"
            onClick={toggle}
            aria-label={label}
            aria-pressed={ended ? undefined : paused}
            // 44 x 44 hit area at every width; on desktop the visible frame is the 32 px inner box.
            className="group inline-flex h-11 min-w-11 items-center justify-center rounded-xs text-[13px] font-semibold text-on-night focus:outline-none"
          >
            <span className="inline-flex h-8 items-center gap-1.5 rounded-xs px-2 group-hover:bg-white/[0.06] group-focus-visible:ring-2 group-focus-visible:ring-brand-on-dark lg:border lg:border-night-line">
              <Icon size={14} />
              <span className="hidden sm:inline">{ended ? "Replay" : paused ? "Play" : "Pause"}</span>
            </span>
          </button>
        }
      />
    </div>
  );
}

function StillCard() {
  const [lane, setLane] = useState<0 | 1 | 2>(2);
  return <Scene t={HERO_RUN_SECONDS} phoneLane={lane} tabs={<PhoneTabs current={lane} done={[true, true, true]} interactive onPick={setLane} />} />;
}

export function HeroDemoCard() {
  return (
    // data-float-avoid: the "Talk to us" launcher yields while it would cover the card, caption or footnote.
    <figure data-float-avoid="" data-product-surface="" aria-labelledby="hero-demo-caption" aria-describedby="hero-demo-story" className="mx-auto w-full max-w-[1200px]">
      {/* The caption sits above the card so it stays in the first screen at 1366 x 768 (HERO-SPEC check 8). */}
      <figcaption id="hero-demo-caption" className="mb-2 text-center text-xs text-on-night-muted">
        {C.caption}
      </figcaption>
      {/* No JS: show the end frame, as under reduced motion (HERO-SPEC section 5). */}
      <noscript>
        <style>{".hd-anim{display:none!important}.hd-still{display:block!important}"}</style>
      </noscript>
      <div className="hd-anim motion-reduce:hidden">
        <AnimatedCard />
      </div>
      <div className="hd-still hidden motion-reduce:block">
        <StillCard />
      </div>
      <p className="mt-3 text-center text-xs text-on-night-muted">{C.footnote}</p>
      <ol id="hero-demo-story" className="sr-only">
        {HERO_STORY.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
    </figure>
  );
}
