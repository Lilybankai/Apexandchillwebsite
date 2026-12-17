"use client";

import { useEffect, useRef, useState } from "react";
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

type MenuId = AioNavGroup["id"] | "all";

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
 * hover or click. Below lg there is one button, naming where you are, that
 * opens every group as one panel: the bar's own menu, kept to one level.
 *
 * Every menu is in the server HTML whether it is open or not (hidden, not
 * unmounted), so every topic page links to every other from its first byte.
 *
 * Styled as a timing-screen sub-nav: mono labels, the current group marked by
 * a hairline under it rather than a pill. On a phone it is dressed so it can't
 * be mistaken for part of the header: a neon rule on its top edge, a raised
 * surface and an "AIO" tag.
 */
export function AioProductBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState<MenuId | null>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef(new Map<MenuId, HTMLButtonElement>());

  const current = AIO_PAGES.find((page) => page.path === pathname);
  const currentGroup = current ? AIO_NAV.find((group) => group.pages.includes(current.key)) : undefined;
  const hereLabel = !current
    ? "Apex AIO pages"
    : currentGroup
      ? `${currentGroup.id === "lmu" ? "LMU" : currentGroup.label} · ${current.navLabel}`
      : current.navLabel;

  // A new page closes whatever was open.
  useEffect(() => setOpen(null), [pathname]);

  // Outside click and Escape close. Escape hands focus back to the button.
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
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

  // The phone panel covers the page: keep the page from scrolling under it.
  useEffect(() => {
    if (open !== "all") return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const toggle = (id: MenuId) => setOpen((cur) => (cur === id ? null : id));
  const keepRef = (id: MenuId) => (el: HTMLButtonElement | null) => {
    if (el) buttonRefs.current.set(id, el);
  };

  return (
    <div
      ref={barRef}
      className="sticky top-16 z-30 border-b border-line bg-base/90 backdrop-blur-md max-sm:bg-surface/95 max-sm:shadow-[0_10px_24px_-14px_rgb(0_0_0/0.9)] lg:top-20"
    >
      <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 bg-neon-cyan sm:hidden" />

      <div className="container-rail flex h-11 items-stretch gap-4 max-sm:h-12 max-sm:gap-3">
        <Link
          href={OVERVIEW.path}
          className="hidden shrink-0 items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-ink sm:flex"
        >
          <span aria-hidden className="h-1.5 w-1.5 bg-cyan" />
          Apex AIO
        </Link>
        {/* The phone's tag. Not a link: Overview is the first item in the menu. */}
        <span
          aria-hidden
          className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-ink sm:hidden"
        >
          <span className="h-1.5 w-1.5 bg-cyan" />
          AIO
        </span>
        <span aria-hidden className="my-3 w-px shrink-0 bg-line" />

        {/* ── lg and up: Overview, then a menu button per group ──────────── */}
        <nav aria-label="Apex AIO" className="hidden min-w-0 flex-1 items-stretch lg:flex">
          <Link
            href={OVERVIEW.path}
            aria-current={current?.key === "overview" ? "page" : undefined}
            className={cn(
              "relative flex shrink-0 items-center whitespace-nowrap px-3 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors",
              current?.key === "overview" ? "text-ink" : "text-muted hover:text-ink",
            )}
          >
            {OVERVIEW.navLabel}
            <Underline on={current?.key === "overview"} />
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

        {/* ── below lg: one button, naming where you are ─────────────────── */}
        <div className="flex min-w-0 flex-1 items-stretch lg:hidden">
          <button
            ref={keepRef("all")}
            type="button"
            onClick={() => toggle("all")}
            aria-expanded={open === "all"}
            aria-controls="aio-menu-all"
            className="flex min-w-0 items-center gap-2 font-mono text-xs uppercase tracking-[0.12em] text-ink"
          >
            <span className="truncate">{hereLabel}</span>
            <ChevronDown
              size={15}
              aria-hidden
              className={cn("shrink-0 text-cyan transition-transform", open === "all" && "rotate-180")}
            />
          </button>
        </div>

        {/* Below md the trial button jumps to the page's closing trial panel rather
            than downloading: the installer is ~330 MB of Windows, and a phone is
            where people browse, not where they install. */}
        <a
          href="#free-trial"
          className="my-2 inline-flex shrink-0 items-center bg-neon-primary px-3 font-display text-xs font-semibold uppercase tracking-wide text-white transition-all hover:brightness-110 md:hidden"
        >
          Try free
        </a>
        <a
          href={AIO_PRODUCT.downloadPath}
          download
          className="my-2 hidden shrink-0 items-center gap-2 bg-neon-primary px-4 font-display text-xs font-semibold uppercase tracking-wide text-white transition-all hover:brightness-110 md:inline-flex"
        >
          <Download size={14} aria-hidden />
          {AIO_PRODUCT.trialDays}-day free trial
        </a>
      </div>

      {/* ── The below-lg panel: every group, stacked ─────────────────────── */}
      <nav
        id="aio-menu-all"
        aria-label="Apex AIO pages"
        className={cn(
          "absolute inset-x-0 top-full max-h-[calc(100dvh-7rem)] overflow-y-auto overscroll-contain border-b border-line bg-base shadow-[0_24px_40px_-20px_rgb(0_0_0/0.9)] lg:hidden",
          open === "all" ? "block" : "hidden",
        )}
      >
        <div className="container-rail pb-6 pt-3">
          <Link
            href={OVERVIEW.path}
            aria-current={current?.key === "overview" ? "page" : undefined}
            className={cn(
              "block border-b border-line py-3",
              current?.key === "overview" ? "text-cyan" : "text-ink",
            )}
          >
            <span className="font-display text-[1rem] font-semibold uppercase tracking-wide">{OVERVIEW.navLabel}</span>
            <span className="block text-xs text-subtle">{OVERVIEW.blurb}</span>
          </Link>
          <div className="grid gap-x-8 sm:grid-cols-2">
            {AIO_NAV.map((group) => (
              <div key={group.id} className="pt-5">
                <p className="mb-1 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-cyan">
                  <span aria-hidden className="h-px w-4 bg-cyan/60" />
                  {group.label}
                </p>
                <ul>
                  {navGroupPages(group).map((page) => {
                    const here = current?.key === page.key;
                    return (
                      <li key={page.key}>
                        <Link
                          href={page.path}
                          aria-current={here ? "page" : undefined}
                          className={cn(
                            "block border-b border-line/60 py-2.5 text-[15px]",
                            here ? "text-cyan" : "text-ink hover:text-cyan",
                          )}
                        >
                          {page.navLabel}
                          <span className="block text-xs text-subtle">{page.blurb}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </nav>
    </div>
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
