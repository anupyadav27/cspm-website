/**
 * Header (phase 2 SPEC section 2).
 *
 * Logo · Products · Solutions · Pricing · Resources · Company, then Log in · Book a demo · Start free (primary).
 * Menu data lives in src/data/site-nav.ts, shared with the footer.
 *
 * Pattern: disclosure navigation (buttons with aria-expanded and aria-controls), not an ARIA menu.
 * - Enter or Space on a trigger toggles its panel; Down arrow opens it and moves focus to the first link.
 * - Tab past the last link closes the panel (focus moves on to the next trigger); Shift+Tab from the first link
 *   returns to the trigger with the panel still open. Escape closes and returns focus to the trigger.
 * - A click outside the header closes it; a route change closes any panel and the drawer; one panel at a time.
 * - Pointer: hover intent (open at once when none is open, switch after 200 ms of rest, close 250 ms after leaving).
 * - Closed panels are `hidden` (out of the tab order and the accessibility tree).
 * Landmarks: desktop nav "Primary", mobile drawer nav "Primary, mobile" (C-4).
 * Mobile drawer: Escape closes it and returns focus to the menu button; the page does not scroll while it is open;
 * `data-nav-drawer-open` on <html> keeps the chat launcher away (TalkToUs).
 */
import { Link, useRouterState } from "@tanstack/react-router";
import {
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import { CheckGlyph, ChevronDownGlyph, CloseGlyph, MenuGlyph } from "@/components/site/icons";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { BTN_PRIMARY, BTN_SECONDARY } from "@/components/site/ledger/OfferBand";
import {
  COMPANY_MENU,
  LOGIN_URL,
  PRODUCTS_MENU,
  RESOURCES_MENU,
  SOLUTIONS_MENU,
  type MenuKey,
  type NavGroup,
  type NavItem,
} from "@/data/site-nav";

export { Logo } from "./Logo";

const MENUS: { key: MenuKey; label: string }[] = [
  { key: "products", label: "Products" },
  { key: "solutions", label: "Solutions" },
  { key: "resources", label: "Resources" },
  { key: "company", label: "Company" },
];

const GROUP_HEADING = "mb-2 font-mono text-xs uppercase tracking-[0.04em] text-caption";
const FOCUS =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand";

/** Square "Live" status tag: drawn check plus the word. */
export function LiveTag({ label = "Live" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-sm border border-pass px-1.5 py-0.5 font-mono text-xs uppercase tracking-[0.04em] text-pass">
      {/* A word break for text readers, so the product name and the tag are not read as one word. */}
      <span className="sr-only"> </span>
      <CheckGlyph aria-hidden className="h-3 w-3" />
      {label}
    </span>
  );
}

function useCurrentPath() {
  return useRouterState({ select: (s) => s.location.pathname });
}

function PanelLink({ item, withDesc = true }: { item: NavItem; withDesc?: boolean }) {
  const path = useCurrentPath();
  const current = path === item.href;
  return (
    <Link
      to={item.href as never}
      search={item.search as never}
      aria-current={current ? "page" : undefined}
      className={cn(
        "group block border-l-2 py-1.5 pl-3 -ml-3",
        current ? "border-brand" : "border-transparent",
        FOCUS,
      )}
    >
      <span className="block text-base font-semibold text-ink group-hover:text-brand group-hover:underline group-hover:decoration-1 group-hover:underline-offset-[3px]">
        {item.title}
      </span>
      {withDesc && item.desc && <span className="block text-sm text-caption">{item.desc}</span>}
    </Link>
  );
}

function GroupList({ group, withDesc = true }: { group: NavGroup; withDesc?: boolean }) {
  return (
    <div>
      <p className={GROUP_HEADING}>{group.heading}</p>
      <ul className="space-y-1">
        {group.items.map((i) => (
          <li key={i.title + i.href}>
            <PanelLink item={i} withDesc={withDesc} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ProductsPanel() {
  const sec = PRODUCTS_MENU.security;
  const soc = PRODUCTS_MENU.agenticSoc;
  return (
    <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,1fr)] divide-x divide-line">
      <div className="pr-8">
        <Link
          to={sec.href as never}
          className={cn("text-base font-semibold text-ink hover:text-brand", FOCUS)}
        >
          {sec.name}
        </Link>
        <p className="mt-1 text-sm text-caption">{sec.line}</p>
        <div className="mt-5 grid grid-cols-3 gap-x-6 gap-y-5">
          {sec.groups.map((g) => (
            <GroupList key={g.heading} group={g} withDesc={false} />
          ))}
        </div>
        <div className="mt-5 flex gap-6 border-t border-line pt-4 text-sm font-semibold">
          <Link to={sec.href as never} className={cn("ledger-link", FOCUS)}>
            {sec.allLabel} &gt;
          </Link>
          <Link to={sec.docs.href as never} className={cn("ledger-link", FOCUS)}>
            {sec.docs.title} &gt;
          </Link>
        </div>
      </div>
      <div className="pl-8">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={soc.href as never}
            className={cn("text-base font-semibold text-ink hover:text-brand", FOCUS)}
          >
            {soc.name}
          </Link>
          <LiveTag label={soc.status} />
        </div>
        <p className="mt-1 text-sm text-caption">{soc.line}</p>
        <ul className="mt-5 space-y-1">
          {soc.items.map((i) => (
            <li key={i.title + i.href}>
              <PanelLink item={i} />
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-line pt-4 text-sm font-semibold">
          <Link
            to={soc.demo.href as never}
            search={soc.demo.search as never}
            className={cn("ledger-link", FOCUS)}
          >
            {soc.demo.title} &gt;
          </Link>
        </p>
      </div>
    </div>
  );
}

function PanelBody({ k }: { k: MenuKey }) {
  if (k === "products") return <ProductsPanel />;
  if (k === "solutions")
    return (
      <div className="grid grid-cols-4 gap-8">
        {SOLUTIONS_MENU.map((g) => (
          <GroupList key={g.heading} group={g} />
        ))}
      </div>
    );
  if (k === "resources")
    return (
      <div className="grid grid-cols-3 gap-8">
        {RESOURCES_MENU.map((g) => (
          <GroupList key={g.heading} group={g} />
        ))}
      </div>
    );
  return (
    <ul className="space-y-1">
      {COMPANY_MENU.map((i) => (
        <li key={i.href}>
          <PanelLink item={i} />
        </li>
      ))}
    </ul>
  );
}

const PANEL_WIDTH: Record<MenuKey, string> = {
  products: "w-[min(1180px,calc(100vw-3rem))]",
  solutions: "w-[min(1100px,calc(100vw-3rem))]",
  resources: "w-[min(840px,calc(100vw-3rem))]",
  company: "w-80",
};

/** The free-plan CTA, carrying the page it was clicked on so sign-ups show their source. */
function StartFreeLink({
  className,
  onClick,
  children = "Start free",
}: {
  className: string;
  onClick?: () => void;
  children?: ReactNode;
}) {
  const pathname = useCurrentPath();
  return (
    <Link
      to="/start-free"
      search={{ from: pathname } as never}
      onClick={onClick}
      className={className}
    >
      {children}
    </Link>
  );
}

export function Navbar() {
  const pathname = useCurrentPath();
  const [open, setOpen] = useState<MenuKey | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<MenuKey | null>(null);
  const openRef = useRef(open);
  openRef.current = open;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverOpenedAt = useRef(0);
  const triggers = useRef<Partial<Record<MenuKey, HTMLButtonElement | null>>>({});
  const panels = useRef<Partial<Record<MenuKey, HTMLDivElement | null>>>({});
  const menuButton = useRef<HTMLButtonElement>(null);

  // Hover intent (as before): open at once when nothing is open, switch after 200 ms of rest, close after 250 ms.
  const hoverOpen = (k: MenuKey) => {
    if (timer.current) clearTimeout(timer.current);
    const cur = openRef.current;
    if (cur === null) {
      hoverOpenedAt.current = Date.now();
      setOpen(k);
    } else if (cur !== k) {
      timer.current = setTimeout(() => {
        hoverOpenedAt.current = Date.now();
        setOpen(k);
      }, 200);
    }
  };
  const hoverClose = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(null), 250);
  };

  // A click that lands just after hover opened the panel keeps it open instead of toggling it shut.
  const onTriggerClick = (k: MenuKey) => {
    if (open === k && Date.now() - hoverOpenedAt.current < 400) return;
    setOpen((cur) => (cur === k ? null : k));
  };

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>, k: MenuKey) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(k);
      requestAnimationFrame(() =>
        panels.current[k]?.querySelector<HTMLElement>("a[href], button")?.focus(),
      );
    }
  };

  // Tab past the last link (or anywhere outside the trigger and its panel) closes it.
  const onGroupBlur = (e: FocusEvent<HTMLDivElement>, k: MenuKey) => {
    const next = e.relatedTarget as Node | null;
    if (next && e.currentTarget.contains(next)) return;
    if (openRef.current === k && next) setOpen(null);
  };

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const cur = openRef.current;
      if (cur) {
        setOpen(null);
        triggers.current[cur]?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (!(e.target as Element | null)?.closest?.("header")) setOpen(null);
    };
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // A route change closes any panel and the drawer.
  useEffect(() => {
    setOpen(null);
    setMobileOpen(false);
  }, [pathname]);

  // Drawer: lock page scroll, tell the launcher, Escape closes and returns focus to the menu button.
  useEffect(() => {
    const root = document.documentElement;
    if (!mobileOpen) {
      root.removeAttribute("data-nav-drawer-open");
      return;
    }
    root.setAttribute("data-nav-drawer-open", "");
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      root.removeAttribute("data-nav-drawer-open");
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  const triggerCls = (isOpen: boolean) =>
    cn(
      "flex h-16 items-center gap-1 px-3 text-base font-medium",
      isOpen ? "text-brand" : "text-ink hover:text-brand",
      FOCUS,
    );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b bg-white",
        scrolled || open || mobileOpen ? "border-line" : "border-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[75rem] items-center justify-between gap-4 px-4 md:px-8 xl:px-0">
        {/* min-h-11: a 44 px hit area inside the 64 px bar; the mark itself is unchanged. */}
        <Logo className="min-h-11" />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center">
            {MENUS.slice(0, 2).map(renderMenuGroup)}
            <li>
              <Link
                to="/pricing"
                aria-current={pathname === "/pricing" ? "page" : undefined}
                className={cn(
                  "relative flex h-16 items-center px-3 text-base font-medium",
                  pathname === "/pricing" ? "text-brand" : "text-ink hover:text-brand",
                  FOCUS,
                )}
              >
                Pricing
              </Link>
            </li>
            {MENUS.slice(2).map(renderMenuGroup)}
          </ul>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href={LOGIN_URL}
            className={cn("px-2 py-2 text-base font-medium text-ink hover:underline", FOCUS)}
          >
            Log in
          </a>
          <Link to="/request-demo" search={{ from: pathname } as never} className={BTN_SECONDARY}>
            Book a demo
          </Link>
          <StartFreeLink className={BTN_PRIMARY} />
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <StartFreeLink className={cn(BTN_PRIMARY, "px-4 text-sm")} />
          <button
            ref={menuButton}
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className={cn(
              "grid h-11 w-11 place-items-center rounded-sm text-ink hover:bg-paper-2",
              FOCUS,
            )}
          >
            {mobileOpen ? (
              <CloseGlyph aria-hidden className="h-6 w-6" />
            ) : (
              <MenuGlyph aria-hidden className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-drawer"
          aria-label="Primary, mobile"
          className="fixed inset-x-0 bottom-0 top-16 overflow-y-auto border-t border-line bg-white lg:hidden"
          style={{ paddingBottom: "var(--consent-h, 0px)" }}
        >
          <ul className="divide-y divide-line border-b border-line px-4">
            {MENUS.slice(0, 2).map(renderMobileSection)}
            <li>
              <Link
                to="/pricing"
                aria-current={pathname === "/pricing" ? "page" : undefined}
                className={cn("flex min-h-12 items-center text-base font-semibold text-ink", FOCUS)}
              >
                Pricing
              </Link>
            </li>
            {MENUS.slice(2).map(renderMobileSection)}
          </ul>
          <div className="space-y-3 px-4 py-6">
            <a
              href={LOGIN_URL}
              className={cn("flex min-h-11 items-center text-base font-medium text-ink", FOCUS)}
            >
              Log in
            </a>
            <Link
              to="/request-demo"
              search={{ from: pathname } as never}
              className={cn(BTN_SECONDARY, "w-full")}
            >
              Book a demo
            </Link>
            <StartFreeLink className={cn(BTN_PRIMARY, "w-full")} />
          </div>
        </nav>
      )}
    </header>
  );

  // Render functions, not nested components: a nested component gets a new identity on every render, which would
  // remount the focused trigger and drop keyboard focus.
  function renderMenuGroup(m: { key: MenuKey; label: string }) {
    const isOpen = open === m.key;
    const id = `menu-${m.key}`;
    return (
      <li
        key={m.key}
        className="relative"
        onMouseEnter={() => hoverOpen(m.key)}
        onMouseLeave={hoverClose}
      >
        <div onBlur={(e) => onGroupBlur(e, m.key)}>
          <button
            ref={(el) => {
              triggers.current[m.key] = el;
            }}
            type="button"
            aria-expanded={isOpen}
            aria-controls={id}
            onClick={() => onTriggerClick(m.key)}
            onKeyDown={(e) => onTriggerKey(e, m.key)}
            className={triggerCls(isOpen)}
          >
            {m.label}
            <ChevronDownGlyph aria-hidden className={cn("h-4 w-4", isOpen && "rotate-180")} />
          </button>
          {isOpen && <span aria-hidden className="absolute inset-x-3 bottom-0 h-0.5 bg-brand" />}
          <div
            id={id}
            ref={(el) => {
              panels.current[m.key] = el;
            }}
            hidden={!isOpen}
            className={cn(
              "z-50",
              m.key === "products" || m.key === "solutions"
                ? "fixed left-1/2 top-16 -translate-x-1/2"
                : "absolute left-0 top-full",
            )}
          >
            <div
              className={cn(
                "rounded-sm border border-line bg-white p-6 shadow-overlay",
                PANEL_WIDTH[m.key],
              )}
            >
              <PanelBody k={m.key} />
            </div>
          </div>
        </div>
      </li>
    );
  }

  function renderMobileSection(m: { key: MenuKey; label: string }) {
    const isOpen = mobileSection === m.key;
    const id = `mobile-${m.key}`;
    const groups: NavGroup[] =
      m.key === "products"
        ? [
            ...PRODUCTS_MENU.security.groups,
            {
              heading: PRODUCTS_MENU.agenticSoc.name,
              items: [...PRODUCTS_MENU.agenticSoc.items, PRODUCTS_MENU.agenticSoc.demo],
            },
          ]
        : m.key === "solutions"
          ? SOLUTIONS_MENU
          : m.key === "resources"
            ? RESOURCES_MENU
            : [{ heading: "Company", items: COMPANY_MENU }];
    return (
      <li key={m.key}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={id}
          onClick={() => setMobileSection(isOpen ? null : m.key)}
          className={cn(
            "flex min-h-12 w-full items-center justify-between text-left text-base font-semibold text-ink",
            FOCUS,
          )}
        >
          {m.label}
          <span aria-hidden className="font-mono text-base text-caption">
            {isOpen ? "-" : "+"}
          </span>
        </button>
        <div id={id} hidden={!isOpen} className="pb-4">
          {m.key === "products" && (
            <div className="mb-3 flex flex-wrap gap-x-4">
              <Link
                to={PRODUCTS_MENU.security.href as never}
                className={cn(
                  "flex min-h-10 items-center text-base font-semibold text-brand",
                  FOCUS,
                )}
              >
                {PRODUCTS_MENU.security.name}
              </Link>
              <span className="flex min-h-10 items-center gap-2">
                <Link
                  to={PRODUCTS_MENU.agenticSoc.href as never}
                  className={cn("text-base font-semibold text-brand", FOCUS)}
                >
                  {PRODUCTS_MENU.agenticSoc.name}
                </Link>
                <LiveTag label={PRODUCTS_MENU.agenticSoc.status} />
              </span>
            </div>
          )}
          {groups.map((g) => (
            <div key={g.heading} className="mb-3">
              <p className={GROUP_HEADING}>{g.heading}</p>
              <ul>
                {g.items.map((i) => (
                  <li key={i.title + i.href}>
                    <Link
                      to={i.href as never}
                      search={i.search as never}
                      aria-current={pathname === i.href ? "page" : undefined}
                      className={cn("flex min-h-10 items-center text-base text-ink", FOCUS)}
                    >
                      {i.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {m.key === "products" && (
            <Link
              to={PRODUCTS_MENU.security.docs.href as never}
              className={cn("flex min-h-10 items-center text-base text-ink", FOCUS)}
            >
              {PRODUCTS_MENU.security.docs.title}
            </Link>
          )}
        </div>
      </li>
    );
  }
}
