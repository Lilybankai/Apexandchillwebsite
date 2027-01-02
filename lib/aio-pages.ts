/**
 * Every page in the Apex AIO section of the site.
 *
 * The main site header only ever links to the hub (`/apex-overlay-system`).
 * The topic pages below are reached from the product bar that the `(aio)`
 * route group's layout renders under the header (grouped by sim and by kind
 * in `lib/aio-nav.ts`), from the hub, from each other's "Also in Apex AIO"
 * lists and from the footer. Add a page here, put its key in a group in
 * `lib/aio-nav.ts`, and it appears in all of those and in the sitemap.
 *
 * Paths are public URLs that rank. Never rename one: if a page truly has to
 * move, keep the old path working with a permanent redirect in next.config.
 *
 * The app's other beta-only sim support is not advertised anywhere on the
 * site, so no page, label or description here may name another sim.
 */
export type AioPageKey =
  | "overview"
  // Le Mans Ultimate
  | "overlays"
  | "vr"
  | "race-engineer"
  | "setups"
  | "pit-wall"
  | "telemetry"
  | "incident-review"
  | "force-feedback"
  // RaceRoom
  | "raceroom"
  | "r3e-overlays"
  | "r3e-vr"
  | "r3e-race-engineer"
  | "r3e-telemetry"
  // Coaching, in both sims
  | "training"
  | "practice"
  | "lap-coach"
  // The rig, in both sims
  | "peripherals"
  // About the app rather than part of it
  | "changelog";

/** The sims a page is about. */
export type AioSim = "lmu" | "r3e";

export const AIO_SIM_NAMES: Record<AioSim, string> = {
  lmu: "Le Mans Ultimate",
  r3e: "RaceRoom",
};

export type AioPage = {
  key: AioPageKey;
  path: string;
  /** The short label in the product bar's menus. */
  navLabel: string;
  /** One short line under the label in the menus. */
  blurb: string;
  /** The `<title>`, written for the search result, not the brand. */
  title: string;
  description: string;
  /** Breadcrumb name: what the page is, in the words people search. */
  breadcrumb: string;
  /** Which sims the page covers. The hub and the changelog cover both. */
  sims: readonly AioSim[];
  /**
   * The page this one sits under in the breadcrumb, when it isn't the hub:
   * the RaceRoom feature pages sit under the RaceRoom page.
   */
  parent?: AioPageKey;
  /**
   * Pages to list first under "Also in Apex AIO", before the ones that share
   * a menu with this page: the links that matter most to a reader of this
   * page, and the ones that tie the two sims together.
   */
  related?: readonly AioPageKey[];
  /**
   * False for a page that is about the app rather than a part of it (the
   * changelog): it stays out of the product bar's menus and the "Also in Apex
   * AIO" lists, but is still in the footer and the sitemap.
   */
  feature?: false;
};

const BOTH: readonly AioSim[] = ["lmu", "r3e"];
const LMU: readonly AioSim[] = ["lmu"];
const R3E: readonly AioSim[] = ["r3e"];

export const AIO_PAGES: readonly AioPage[] = [
  {
    key: "overview",
    path: "/apex-overlay-system",
    navLabel: "Overview",
    blurb: "The whole app, both sims, one price",
    // Brand-led on purpose: the topic pages own "LMU overlays", "RaceRoom
    // overlays" and the rest, so the hub shouldn't compete with them.
    title: "Apex AIO: All-in-One App for Le Mans Ultimate & RaceRoom",
    description:
      "The all-in-one sim racing app for Le Mans Ultimate and RaceRoom: overlays, a voice race engineer, coaching, telemetry and rig lights. 7 days free.",
    breadcrumb: "Apex AIO System",
    sims: BOTH,
  },

  // ── Le Mans Ultimate ──────────────────────────────────────────────────────
  {
    key: "overlays",
    path: "/lmu-overlays",
    navLabel: "Overlays",
    blurb: "20 widgets for OBS and over the sim",
    title: "LMU Overlays: Le Mans Ultimate HUD & OBS Overlays | Apex AIO",
    description:
      "20 lightweight Le Mans Ultimate overlays for OBS or in-game: standings, relative, radar, 3D track map, fuel, track limits and a working MFD.",
    breadcrumb: "LMU Overlays",
    sims: LMU,
    related: ["r3e-overlays", "vr", "training"],
  },
  {
    key: "vr",
    path: "/lmu-vr-overlays",
    navLabel: "VR overlays",
    blurb: "Panels fixed in the cockpit, via SteamVR",
    // "LMU VR overlay" is the search; "VR HUD" is how sim racers say it.
    title: "LMU VR Overlays: Le Mans Ultimate VR HUD for SteamVR | Apex AIO",
    description:
      "Your Le Mans Ultimate overlays inside the headset: speedo, relative, standings, fuel, track map and the MFD, each a panel fixed in the cockpit. Via SteamVR.",
    breadcrumb: "LMU VR Overlays",
    sims: LMU,
    related: ["overlays", "r3e-vr"],
  },
  {
    key: "race-engineer",
    path: "/lmu-race-engineer",
    navLabel: "Race engineer",
    blurb: "Push-to-talk answers from live telemetry",
    title: "LMU Race Engineer: Voice Radio for Le Mans Ultimate | Apex AIO",
    description:
      "A voice race engineer for Le Mans Ultimate. Press a wheel button, ask for gaps, fuel or pit windows, and get the answer from live telemetry, offline.",
    breadcrumb: "LMU Race Engineer",
    sims: LMU,
    related: ["r3e-race-engineer", "practice"],
  },
  {
    key: "setups",
    path: "/lmu-setups",
    navLabel: "Setups",
    blurb: "Community setups and a live optimiser",
    title: "LMU Setups: Le Mans Ultimate Community Setups | Apex AIO",
    description:
      "Le Mans Ultimate community setups ranked by verified lap times, plus a live setup editor and optimiser. Send any setup straight into LMU.",
    breadcrumb: "LMU Setups",
    sims: LMU,
  },
  {
    key: "pit-wall",
    path: "/lmu-pit-wall",
    navLabel: "Pit wall",
    blurb: "A live endurance board for the crew",
    title: "LMU Pit Wall: Le Mans Ultimate Team Endurance Dashboard",
    description:
      "A live Le Mans Ultimate pit wall for endurance teams: timing, fuel strategy, tyres, weather and the track map, in the app or any browser.",
    breadcrumb: "LMU Pit Wall",
    sims: LMU,
  },
  {
    key: "telemetry",
    path: "/lmu-telemetry",
    navLabel: "Telemetry",
    blurb: "Every lap, your optimal lap, lap compare",
    title: "LMU Telemetry: Le Mans Ultimate Lap Comparison | Apex AIO",
    description:
      "Le Mans Ultimate telemetry on your own PC: every lap you've driven, your optimal lap, and two laps compared corner by corner.",
    breadcrumb: "LMU Telemetry",
    sims: LMU,
    related: ["lap-coach", "practice", "r3e-telemetry"],
  },
  {
    key: "incident-review",
    path: "/lmu-incident-review",
    navLabel: "Race log",
    blurb: "Contacts and penalties, one click from the replay",
    title: "LMU Incident Review: Race Log & Replays | Apex AIO",
    description:
      "Review every LMU race incident: contacts graded light or heavy, track limits, penalties and damage on a timeline, each a click from the game's replay.",
    breadcrumb: "LMU Incident Review",
    sims: LMU,
  },
  {
    key: "force-feedback",
    path: "/lmu-force-feedback",
    navLabel: "Force feedback",
    blurb: "The Wheel tab, an early alpha",
    title: "LMU Force Feedback: Le Mans Ultimate FFB App (Alpha) | Apex AIO",
    description:
      "The Wheel tab builds Le Mans Ultimate force feedback from live telemetry with MyFFB: per-car auto strength, real-car effects and profiles. An early alpha.",
    breadcrumb: "LMU Force Feedback",
    sims: LMU,
    related: ["peripherals"],
  },

  // ── RaceRoom ──────────────────────────────────────────────────────────────
  {
    key: "raceroom",
    path: "/raceroom-app",
    navLabel: "RaceRoom app",
    blurb: "Everything Apex AIO does in RaceRoom",
    title: "RaceRoom App: Overlays, Engineer & Ranked Tools | Apex AIO",
    description:
      "Apex AIO for RaceRoom Racing Experience: overlays with live ranked rating and reputation, a voice race engineer, league leaderboards, race review and coaching.",
    breadcrumb: "RaceRoom App",
    sims: R3E,
    related: ["training", "practice", "peripherals"],
  },
  {
    key: "r3e-overlays",
    path: "/raceroom-overlays",
    navLabel: "Overlays",
    blurb: "Standings with rating, a real map and radar",
    title: "RaceRoom Overlays: R3E HUD & OBS, with Rating | Apex AIO",
    description:
      "RaceRoom overlays for OBS and in-game: standings and relative with live rating and reputation, a real track map and radar, tyres, fuel and a pit panel.",
    breadcrumb: "RaceRoom Overlays",
    sims: R3E,
    parent: "raceroom",
    related: ["raceroom", "overlays"],
  },
  {
    key: "r3e-vr",
    path: "/raceroom-vr-overlays",
    navLabel: "VR overlays",
    blurb: "Panels in the headset, rating and all",
    title: "RaceRoom VR Overlays: R3E VR HUD for SteamVR | Apex AIO",
    description:
      "Your RaceRoom overlays in the headset: standings with live rating, relative, radar, track map and tyre temps, each a panel fixed in the cockpit. Via SteamVR.",
    breadcrumb: "RaceRoom VR Overlays",
    sims: R3E,
    parent: "raceroom",
    related: ["r3e-overlays", "vr", "raceroom"],
  },
  {
    key: "r3e-race-engineer",
    path: "/raceroom-race-engineer",
    navLabel: "Race engineer",
    blurb: "Incident points, penalties and flags on the radio",
    title: "RaceRoom Race Engineer: Voice Radio for R3E | Apex AIO",
    description:
      "A push-to-talk race engineer for RaceRoom: incident points against the limit, cut warnings, penalties with their reason, flags and your rating at the flag.",
    breadcrumb: "RaceRoom Race Engineer",
    sims: R3E,
    parent: "raceroom",
    related: ["raceroom", "race-engineer"],
  },
  {
    key: "r3e-telemetry",
    path: "/raceroom-telemetry",
    navLabel: "Telemetry & boards",
    blurb: "Leaderboards, race review, lap compare",
    title: "RaceRoom Telemetry & Leaderboards: R3E Lap Review | Apex AIO",
    description:
      "RaceRoom telemetry and leaderboards: your live rank in the Leaderboard Challenge, league boards per layout and class, and every race and lap reviewed.",
    breadcrumb: "RaceRoom Telemetry & Leaderboards",
    sims: R3E,
    parent: "raceroom",
    related: ["raceroom", "lap-coach", "practice"],
  },

  // ── Coaching ──────────────────────────────────────────────────────────────
  {
    key: "training",
    path: "/sim-racing-training-overlays",
    navLabel: "Training mode",
    blurb: "Ghost HUD, brake cues and corner analysis",
    title: "Sim Racing Training Overlays: Ghost HUD for LMU & RaceRoom",
    description:
      "Training mode for Le Mans Ultimate and RaceRoom practice: chase a faster lap with Ghost HUD, a brake cue, corner analysis, a live gap and a lap strip.",
    breadcrumb: "Training Overlays",
    sims: BOTH,
    related: ["practice", "lap-coach"],
  },
  {
    key: "practice",
    path: "/sim-racing-practice-coach",
    navLabel: "Practice coach",
    blurb: "Practice review, habits and a coach on the radio",
    title: "AI Sim Racing Practice Coach for LMU & RaceRoom | Apex AIO",
    description:
      "A practice coach for Le Mans Ultimate and RaceRoom: corner-by-corner accuracy, an AI coach's takeaways, your driving habits and live cues on the radio.",
    breadcrumb: "Practice Coach",
    sims: BOTH,
    related: ["training", "lap-coach"],
  },
  {
    key: "lap-coach",
    path: "/sim-racing-lap-coach",
    navLabel: "Lap coach",
    blurb: "Review's coach, Show me and fair comparisons",
    title: "Sim Racing Lap Coach: Compare Laps Fairly in LMU & RaceRoom",
    description:
      "Compare your lap with a faster one and see where the time goes, corner by corner. Show me walks you through it, and fair chips flag laps not worth chasing.",
    breadcrumb: "Lap Coach",
    sims: BOTH,
    related: ["practice", "telemetry", "r3e-telemetry"],
  },

  // ── The rig ───────────────────────────────────────────────────────────────
  {
    key: "peripherals",
    path: "/sim-racing-rev-lights",
    navLabel: "Rev lights & haptics (beta)",
    blurb: "In beta: MOZA and Fanatec lights, shakers, pedals",
    title: "Sim Racing Rev Lights, Bass Shakers & Pedal Haptics (Beta) | Apex AIO",
    description:
      "In beta: the Peripherals tab drives MOZA and Fanatec rev lights, SimHub-compatible light bars, bass shakers and pedal haptics from live telemetry in LMU and RaceRoom.",
    breadcrumb: "Rev Lights & Haptics",
    sims: BOTH,
    related: ["force-feedback"],
  },

  // ── About the app ─────────────────────────────────────────────────────────
  {
    key: "changelog",
    // Brand in the slug and title: people looking for release notes search
    // for the app by name, and "LMU changelog" would read as the game's.
    path: "/apex-aio-changelog",
    navLabel: "Changelog",
    blurb: "Every stable release",
    title: "Apex AIO Changelog: Le Mans Ultimate App Updates",
    description:
      "Every stable Apex AIO release for Le Mans Ultimate, newest first: what was added, changed and fixed in each update of the app, from its release notes.",
    breadcrumb: "Apex AIO Changelog",
    sims: BOTH,
    feature: false,
  },
] as const;

/** The pages that make up the product tour: the menus and "Also in Apex AIO". */
export const AIO_FEATURE_PAGES: readonly AioPage[] = AIO_PAGES.filter((p) => p.feature !== false);

export function getAioPage(key: AioPageKey): AioPage {
  const page = AIO_PAGES.find((p) => p.key === key);
  if (!page) throw new Error(`Unknown AIO page: ${key}`);
  return page;
}
