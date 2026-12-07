/**
 * Every page in the Apex AIO section of the site, in product-bar order.
 *
 * The main site header only ever links to the hub (`/apex-overlay-system`).
 * The topic pages below are reached from the product bar that the `(aio)`
 * route group's layout renders under the header, from the hub's feature
 * explorer, and from the footer. Add a page here and it appears in all three
 * and in the sitemap — there is no other list to keep in step.
 */
export type AioPageKey =
  | "overview"
  | "overlays"
  | "vr"
  | "race-engineer"
  | "setups"
  | "pit-wall"
  | "telemetry"
  | "incident-review"
  | "changelog";

export type AioPage = {
  key: AioPageKey;
  path: string;
  /** The short label in the product bar and footer. */
  navLabel: string;
  /** The `<title>`, written for the search result, not the brand. */
  title: string;
  description: string;
  /** Breadcrumb name — what the page is, in the words people search. */
  breadcrumb: string;
  /**
   * False for a page that is about the app rather than a part of it (the
   * changelog): it stays out of the numbered product bar and the "Also in
   * Apex AIO" list, which are the feature tour, but is still in the footer
   * and the sitemap. Nine items no longer fit the bar at desktop width.
   */
  feature?: false;
};

export const AIO_PAGES: readonly AioPage[] = [
  {
    key: "overview",
    path: "/apex-overlay-system",
    navLabel: "Overview",
    // Brand-led on purpose: the topic pages own "LMU overlays", "LMU race
    // engineer" and the rest, so the hub shouldn't compete with them.
    title: "Apex AIO: The All-in-One App for Le Mans Ultimate",
    description:
      "Apex AIO is the all-in-one Le Mans Ultimate app: overlays, a voice race engineer, setups, a team pit wall and telemetry in one download. 7 days free.",
    breadcrumb: "Apex AIO System",
  },
  {
    key: "overlays",
    path: "/lmu-overlays",
    navLabel: "Overlays",
    title: "LMU Overlays: Le Mans Ultimate HUD & OBS Overlays | Apex AIO",
    description:
      "20 lightweight Le Mans Ultimate overlays for OBS or in-game: standings, relative, radar, 3D track map, fuel, track limits and a working MFD.",
    breadcrumb: "LMU Overlays",
  },
  {
    key: "vr",
    path: "/lmu-vr-overlays",
    navLabel: "VR",
    // "LMU VR overlay" is the search; "VR HUD" is how sim racers say it.
    title: "LMU VR Overlays: Le Mans Ultimate VR HUD for SteamVR | Apex AIO",
    description:
      "Your Le Mans Ultimate overlays inside the headset: speedo, relative, standings, fuel, track map and the MFD, each a panel fixed in the cockpit. Via SteamVR.",
    breadcrumb: "LMU VR Overlays",
  },
  {
    key: "race-engineer",
    path: "/lmu-race-engineer",
    navLabel: "Race Engineer",
    title: "LMU Race Engineer: Voice Radio for Le Mans Ultimate | Apex AIO",
    description:
      "A voice race engineer for Le Mans Ultimate. Press a wheel button, ask for gaps, fuel or pit windows, and get the answer from live telemetry, offline.",
    breadcrumb: "LMU Race Engineer",
  },
  {
    key: "setups",
    path: "/lmu-setups",
    navLabel: "Setups",
    title: "LMU Setups: Le Mans Ultimate Community Setups | Apex AIO",
    description:
      "Le Mans Ultimate community setups ranked by verified lap times, plus a live setup editor and optimiser. Send any setup straight into LMU.",
    breadcrumb: "LMU Setups",
  },
  {
    key: "pit-wall",
    path: "/lmu-pit-wall",
    navLabel: "Pit Wall",
    title: "LMU Pit Wall: Le Mans Ultimate Team Endurance Dashboard",
    description:
      "A live Le Mans Ultimate pit wall for endurance teams: timing, fuel strategy, tyres, weather and the track map, in the app or any browser.",
    breadcrumb: "LMU Pit Wall",
  },
  {
    key: "telemetry",
    path: "/lmu-telemetry",
    navLabel: "Telemetry",
    title: "LMU Telemetry: Le Mans Ultimate Lap Comparison | Apex AIO",
    description:
      "Le Mans Ultimate telemetry on your own PC: every lap you've driven, your optimal lap, and two laps compared corner by corner.",
    breadcrumb: "LMU Telemetry",
  },
  {
    key: "incident-review",
    path: "/lmu-incident-review",
    navLabel: "Race Log",
    title: "LMU Incident Review: Race Log & Replays | Apex AIO",
    description:
      "Review every LMU race incident: contacts graded light or heavy, track limits, penalties and damage on a timeline, each a click from the game's replay.",
    breadcrumb: "LMU Incident Review",
  },
  {
    key: "changelog",
    // Brand in the slug and title: people looking for release notes search
    // for the app by name, and "LMU changelog" would read as the game's.
    path: "/apex-aio-changelog",
    navLabel: "Changelog",
    title: "Apex AIO Changelog: Le Mans Ultimate App Updates",
    description:
      "Every stable Apex AIO release for Le Mans Ultimate, newest first: what was added, changed and fixed in each update of the app, from its release notes.",
    breadcrumb: "Apex AIO Changelog",
    feature: false,
  },
] as const;

/** The pages that make up the product tour: the bar and "Also in Apex AIO". */
export const AIO_FEATURE_PAGES: readonly AioPage[] = AIO_PAGES.filter((p) => p.feature !== false);

export function getAioPage(key: AioPageKey): AioPage {
  const page = AIO_PAGES.find((p) => p.key === key);
  if (!page) throw new Error(`Unknown AIO page: ${key}`);
  return page;
}
