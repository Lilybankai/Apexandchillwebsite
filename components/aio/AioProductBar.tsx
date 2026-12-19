"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Download } from "lucide-react";
import { AIO_PRODUCT } from "@/lib/aio";
import { AIO_NAV, AIO_NAV_ORPHANS, navGroupPages, type AioNavGroup } from "@/lib/aio-nav";
import { AIO_PAGES, getAioPage, type AioPageKey } from "@/lib/aio-pages";
import { cn } from "@/lib/utils";

const OVERVIEW = getAioPage("overview");

if (process.env.NODE_ENV !== "production" && AIO_NAV_ORPHANS.length > 0) {
  console.warn(`[aio] pages no menu reaches: ${AIO_NAV_ORPHANS.join(", ")}. Add them to lib/aio-nav.ts.`);
}

type MenuId = AioNavGroup["id"];

/**
 * The second bar every Apex AIO page carries under the site header: the
 * product's own navigation, so the main header keeps its single "Apex AIO"
 * entry however many topic pages the product grows.
 *
 * The pages are grouped (lib/aio-nav.ts): a menu per sim, Le Mans Ultimate and
 * RaceRoom, then Coaching and Rig for the parts that work in both. The bar
 * holds five labels however many pages there are; a new page goes into a menu,
 * not onto the bar. It used to list every page in a row, and nine no longer
 * fitted at 1440 px.
 *
 * From lg up each group is a button that opens its menu below the bar, on
 * hover or click.
 *
 * Below lg the pages are on show rather than behind a button: a row of tabs,
 * one per group, and under it the chosen group's pages as a row of chips that
 * scrolls sideways, the current page lit. The tab that starts selected is the
 * current page's group. A chip cut off at the edge, and a fade, say there are
 * more. This replaced a single "where you are" button that opened every
 * group: on a phone it read as the page's title, sat under the site's own
 * MENU button, and people missed it.
 *
 * Every group's links are in the server HTML whether shown or not (hidden,
 * not unmounted), so every topic page links to every other from its first
 * byte.
 *
 * Styled as a timing-screen sub-nav: mono labels, the current group marked by
 * a hairline under it rather than a pill. On a phone it is dressed so it can't
 * be mistaken for part of the header: a neon rule on its top edge, a raised
 * surface and an "AIO" tag. There the trial button leaves the bar to float in
 * the bottom corner (PhoneTrialButton), so the four tabs get the row.
 */
export function AioProductBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState<MenuId | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef(new Map<MenuId, HTMLButtonElement>());

  const current = AIO_PAGES.find((page) => page.path === pathname);
  const currentGroupIndex = current ? AIO_NAV.findIndex((group) => group.pages.includes(current.key)) : -1;
  const isOverview = current?.key === "overview";

  // Below lg: the group whose chips are showing. Starts on the current page's.
  const [tab, setTab] = useState(Math.max(currentGroupIndex, 0));
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // A new page closes whatever was open and shows its own group's chips.
  useEffect(() => {
    setOpen(null);
    setTab(Math.max(currentGroupIndex, 0));
  }, [pathname, currentGroupIndex]);

  // Outside click and Escape close. Escape hands focus back to the button.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      buttonRefs.current.get(open)?.focus();
      setOpen(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = (id: MenuId) => setOpen((cur) => (cur === id ? null : id));
  const keepRef = (id: MenuId) => (el: HTMLButtonElement | null) => {
    if (el) buttonRefs.current.set(id, el);
  };

  // The tabs pattern's keys: arrows move and select, Home and End jump.
  const onTabKey = (e: KeyboardEvent<HTMLElement>) => {
    const last = AIO_NAV.length - 1;
    const next =
      e.key === "ArrowRight" ? (tab === last ? 0 : tab + 1)
      : e.key === "ArrowLeft" ? (tab === 0 ? last : tab - 1)
      : e.key === "Home" ? 0
      : e.key === "End" ? last
      : null;
    if (next === null) return;
    e.preventDefault();
    setTab(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <>
      <div
        ref={barRef}
        className="sticky top-16 z-30 border-b border-line bg-base/90 backdrop-blur-md max-sm:bg-surface/95 max-sm:shadow-[0_10px_24px_-14px_rgb(0_0_0/0.9)] lg:top-20"
      >
        <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-neon-cyan sm:hidden" />

        <div className="container-rail flex h-11 items-stretch gap-4 max-sm:gap-0 max-lg:border-b max-lg:border-line">
          <Link
            href={OVERVIEW.path}
            aria-current={isOverview ? "page" : undefined}
            className="hidden shrink-0 items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-ink sm:flex"
          >
            <span aria-hidden className="h-1.5 w-1.5 bg-cyan" />
            Apex AIO
          </Link>
          {/* The phone's tag, and its way to the overview. */}
          <Link
            href={OVERVIEW.path}
            aria-label={`Apex AIO ${OVERVIEW.navLabel.toLowerCase()}`}
            aria-current={isOverview ? "page" : undefined}
            className={cn(
              "-ml-5 flex w-[3.75rem] shrink-0 max-[359px]:w-14 items-center justify-center gap-1.5 border-r border-line pl-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] sm:hidden",
              // `text-base` would be read as a font size, so the colour is spelled out.
              isOverview ? "bg-cyan text-[rgb(var(--color-base))]" : "text-ink",
            )}
          >
            <span aria-hidden className={cn("h-1.5 w-1.5", isOverview ? "bg-base" : "bg-cyan")} />
            AIO
          </Link>
          <span aria-hidden className="my-3 w-px shrink-0 bg-line max-sm:hidden" />

          {/* ── lg and up: Overview, then a menu button per group ──────────── */}
          <nav aria-label="Apex AIO" className="hidden min-w-0 flex-1 items-stretch lg:flex">
            <Link
              href={OVERVIEW.path}
              aria-current={isOverview ? "page" : undefined}
              className={cn(
                "relative flex shrink-0 items-center whitespace-nowrap px-3 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors",
                isOverview ? "text-ink" : "text-muted hover:text-ink",
              )}
            >
              {OVERVIEW.navLabel}
              <Underline on={isOverview} />
            </Link>

            {AIO_NAV.map((group) => {
              const isOpen = open === group.id;
              const active = current ? group.pages.includes(current.key) : false;
              const wide = group.pages.length > 5;
              return (
                <div
                  key={group.id}
                  className="relative flex"
                  onMouseEnter={() => setOpen(group.id)}
                  onMouseLeave={() => setOpen((cur) => (cur === group.id ? null : cur))}
                >
                  <button
                    ref={keepRef(group.id)}
                    type="button"
                    onClick={() => toggle(group.id)}
                    aria-expanded={isOpen}
                    aria-controls={`aio-menu-${group.id}`}
                    className={cn(
                      "relative flex items-center gap-1.5 whitespace-nowrap px-3 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors",
                      active || isOpen ? "text-ink" : "text-muted hover:text-ink",
                    )}
                  >
                    {group.label}
                    <ChevronDown
                      size={13}
                      aria-hidden
                      className={cn("transition-transform", isOpen ? "rotate-180 text-cyan" : "text-subtle")}
                    />
                    <Underline on={active} />
                  </button>

                  <div
                    id={`aio-menu-${group.id}`}
                    className={cn(
                      "absolute left-0 top-full z-40 transition-[opacity,transform,visibility] duration-150",
                      wide ? "w-[600px]" : "w-[340px]",
                      isOpen ? "visible opacity-100" : "pointer-events-none invisible -translate-y-1 opacity-0",
                    )}
                  >
                    <MenuPanel group={group} currentKey={current?.key} columns={wide ? 2 : 1} />
                  </div>
                </div>
              );
            })}
          </nav>

          {/* ── below lg: a tab per group ───────────────────────────────────── */}
          <div
            role="tablist"
            aria-label="Apex AIO pages by sim"
            onKeyDown={onTabKey}
            className="flex min-w-0 flex-1 items-stretch max-sm:-mr-5 lg:hidden"
          >
            {AIO_NAV.map((group, i) => {
              const selected = tab === i;
              const here = i === currentGroupIndex;
              return (
                <button
                  key={group.id}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`aio-tab-${group.id}`}
                  aria-selected={selected}
                  aria-controls={`aio-chips-${group.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setTab(i)}
                  className={cn(
                    "relative flex min-w-0 flex-1 items-center justify-center gap-1 px-1 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors max-[359px]:text-[10px] max-[359px]:tracking-normal sm:max-w-[9rem]",
                    selected ? "font-semibold text-ink" : "text-muted hover:text-ink",
                  )}
                >
                  <span className="truncate">{group.short}</span>
                  {/* The group you're in, when you've tabbed away from it. */}
                  {here && !selected && <span aria-hidden className="h-1 w-1 shrink-0 bg-cyan" />}
                  <span
                    aria-hidden
                    className={cn("absolute inset-x-2 bottom-0 h-0.5", selected ? "bg-cyan" : "bg-transparent")}
                  />
                </button>
              );
            })}
          </div>

          {/* Below md the trial button floats instead (PhoneTrialButton). */}
          <a
            href={AIO_PRODUCT.downloadPath}
            download
            className="my-2 hidden shrink-0 items-center gap-2 bg-neon-primary px-4 font-display text-xs font-semibold uppercase tracking-wide text-white transition-all hover:brightness-110 md:inline-flex"
          >
            <Download size={14} aria-hidden />
            {AIO_PRODUCT.trialDays}-day free trial
          </a>
        </div>

        {/* ── below lg: the selected group's pages, as chips ─────────────── */}
        <div className="lg:hidden">
          {AIO_NAV.map((group, i) => (
            <ChipRow
              key={group.id}
              group={group}
              currentKey={current?.key}
              shown={tab === i}
            />
          ))}
        </div>
      </div>

      <PhoneTrialButton />
    </>
  );
}

/**
 * One group's pages as a row of chips that scrolls sideways. When it is shown
 * it scrolls the current page's chip into view, and fades whichever edge has
 * more chips past it.
 */
function ChipRow({
  group,
  currentKey,
  shown,
}: {
  group: AioNavGroup;
  currentKey?: AioPageKey;
  shown: boolean;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [fade, setFade] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const left = el.scrollLeft > 4;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    setFade((f) => (f.left === left && f.right === right ? f : { left, right }));
  }, []);

  // Before paint, so the row never shows at the wrong offset first.
  useLayoutEffect(() => {
    const el = listRef.current;
    if (!shown || !el) return;
    const chip = el.querySelector<HTMLElement>('[aria-current="page"]');
    // Leave the chip before it peeking out, so it's clear the row goes back.
    el.scrollLeft = chip ? Math.max(0, chip.offsetLeft - 56) : 0;
    measure();
  }, [shown, currentKey, measure]);

  useEffect(() => {
    if (!shown) return;
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [shown, measure]);

  return (
    <div
      role="tabpanel"
      id={`aio-chips-${group.id}`}
      aria-labelledby={`aio-tab-${group.id}`}
      hidden={!shown}
      className="relative"
    >
      <ul
        ref={listRef}
        onScroll={measure}
        className="flex gap-2 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:px-8 [&::-webkit-scrollbar]:hidden"
      >
        {navGroupPages(group).map((page) => {
          const here = currentKey === page.key;
          return (
            <li key={page.key} className="shrink-0">
              <Link
                href={page.path}
                aria-current={here ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center whitespace-nowrap border px-3.5 text-sm font-semibold transition-colors",
                  here
                    ? "border-cyan bg-cyan text-[rgb(var(--color-base))]"
                    : "border-line bg-elevated text-ink hover:border-cyan/60 hover:text-cyan",
                )}
              >
                {page.navLabel}
              </Link>
            </li>
          );
        })}
      </ul>
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-surface to-transparent transition-opacity sm:from-base",
          fade.left ? "opacity-100" : "opacity-0",
        )}
      />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-surface to-transparent transition-opacity sm:from-base",
          fade.right ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}

/**
 * The phone's trial button, floating in the bottom corner so the bar's top row
 * is left to the tabs. It jumps to the page's closing trial panel rather than
 * downloading: the installer is ~330 MB of Windows, and a phone is where people
 * browse, not where they install. It steps aside while that panel is on screen,
 * where it would only repeat it.
 */
function PhoneTrialButton() {
  const pathname = usePathname();
  const [panelInView, setPanelInView] = useState(false);

  // Looked up on each scroll, not once: the panel streams in after the bar
  // mounts, so it may not be in the page yet when this first runs.
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const rect = document.getElementById("free-trial")?.getBoundingClientRect();
      setPanelInView(!!rect && rect.top < window.innerHeight && rect.bottom > 0);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  return (
    <a
      href="#free-trial"
      aria-hidden={panelInView || undefined}
      tabIndex={panelInView ? -1 : undefined}
      className={cn(
        "fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-[70] inline-flex h-12 items-center bg-neon-primary px-5 font-display text-sm font-semibold uppercase tracking-wide text-white shadow-[0_12px_30px_-10px_rgb(var(--color-accent-2))] transition-[opacity,transform] duration-200 md:hidden",
        panelInView ? "pointer-events-none translate-y-3 opacity-0" : "opacity-100",
      )}
    >
      Try free · {AIO_PRODUCT.trialDays} days
    </a>
  );
}

/** The hairline under the current page or group. */
function Underline({ on }: { on: boolean }) {
  return <span aria-hidden className={cn("absolute inset-x-3 bottom-0 h-px", on ? "bg-cyan" : "bg-transparent")} />;
}

/** One group's open menu: its line, then a link per page with its blurb. */
function MenuPanel({
  group,
  currentKey,
  columns,
}: {
  group: AioNavGroup;
  currentKey?: AioPageKey;
  columns: 1 | 2;
}) {
  return (
    <div className="border border-line bg-base p-2 shadow-[0_24px_48px_-18px_rgb(0_0_0/0.95)]">
      <p className="border-b border-line px-3 pb-2.5 pt-1.5 text-xs text-subtle">{group.intro}</p>
      <ul className={cn("grid pt-1", columns === 2 && "grid-cols-2")}>
        {navGroupPages(group).map((page) => {
          const here = currentKey === page.key;
          return (
            <li key={page.key}>
              <Link
                href={page.path}
                aria-current={here ? "page" : undefined}
                className={cn(
                  "block border-l-2 px-3 py-2 transition-colors",
                  here ? "border-cyan bg-surface/60" : "border-transparent hover:border-line hover:bg-surface/40",
                )}
              >
                <span
                  className={cn(
                    "block font-display text-sm font-semibold uppercase tracking-wide",
                    here ? "text-cyan" : "text-ink",
                  )}
                >
                  {page.navLabel}
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-subtle">{page.blurb}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
