import { AIO_FEATURE_PAGES, getAioPage, type AioPage, type AioPageKey } from "@/lib/aio-pages";

/**
 * How the Apex AIO pages are grouped in the product bar's menus and the
 * footer: one menu per sim, then the parts of the app that work in both.
 *
 * A page can sit in more than one group (force feedback is an LMU page and a
 * rig page). Every page in `AIO_FEATURE_PAGES` other than the hub must be in
 * at least one group, or the bar can't reach it: `AIO_NAV_ORPHANS` lists any
 * that aren't, and the bar warns about them in development.
 */
export type AioNavGroup = {
  id: "lmu" | "r3e" | "coaching" | "rig";
  /** The menu button. */
  label: string;
  /** The tab on a phone, where four have to share one row. */
  short: string;
  /** One line at the top of the open menu. */
  intro: string;
  pages: readonly AioPageKey[];
};

export const AIO_NAV: readonly AioNavGroup[] = [
  {
    id: "lmu",
    label: "Le Mans Ultimate",
    short: "LMU",
    intro: "Everything for LMU, from the overlays to the team pit wall.",
    pages: ["overlays", "vr", "race-engineer", "setups", "pit-wall", "telemetry", "incident-review", "force-feedback"],
  },
  {
    id: "r3e",
    label: "RaceRoom",
    short: "RaceRoom",
    intro: "Overlays, VR panels, radio, ranked tools and boards for RaceRoom.",
    pages: ["raceroom", "r3e-overlays", "r3e-vr", "r3e-race-engineer", "r3e-telemetry"],
  },
  {
    id: "coaching",
    label: "Coaching",
    short: "Coaching",
    intro: "Get quicker in practice, in Le Mans Ultimate and RaceRoom.",
    pages: ["training", "practice", "lap-coach"],
  },
  {
    id: "rig",
    label: "Rig",
    short: "Rig",
    intro: "Lights, shakers and force feedback, driven from the car.",
    pages: ["peripherals", "force-feedback"],
  },
];

/** The group's pages, resolved from the registry. */
export function navGroupPages(group: AioNavGroup): AioPage[] {
  return group.pages.map(getAioPage);
}

/** Feature pages that no menu reaches. Should always be empty. */
export const AIO_NAV_ORPHANS: readonly AioPageKey[] = AIO_FEATURE_PAGES.filter(
  (page) => page.key !== "overview" && !AIO_NAV.some((group) => group.pages.includes(page.key)),
).map((page) => page.key);

/**
 * "Also in Apex AIO" for one page: its own `related` picks first, then the
 * other pages in the menus it sits in, then the hub. Capped, so a page links
 * to the pages nearest it rather than to all twenty.
 */
export function relatedAioPages(key: AioPageKey, limit = 7): AioPage[] {
  const out: AioPageKey[] = [];
  const add = (k: AioPageKey) => {
    if (k !== key && !out.includes(k)) out.push(k);
  };
  getAioPage(key).related?.forEach(add);
  for (const group of AIO_NAV) {
    if (group.pages.includes(key)) group.pages.forEach(add);
  }
  const pages = out.slice(0, limit - 1).map(getAioPage);
  if (key !== "overview") pages.push(getAioPage("overview"));
  return pages;
}
