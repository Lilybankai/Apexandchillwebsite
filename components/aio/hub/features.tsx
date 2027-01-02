import type { ReactNode } from "react";
import { ArrowUp } from "lucide-react";
import { LazyVisual } from "@/components/aio/hub/LazyVisual";
import { getAioPage, type AioPageKey } from "@/lib/aio-pages";

/**
 * The hub's feature explorer, as data. One entry is one tab: add a feature
 * here and it gets a tab, a panel, its copy in the server HTML and a link to
 * its topic page. Nothing else to edit.
 *
 * The copy is built on the server. The mocks are not: each is a
 * `<LazyVisual id>` that loads when its tab is first shown, because rendered
 * into every hidden panel they were most of the hub's HTML. A new mock needs
 * an entry in LazyVisual's loader map.
 *
 * SVG ids: every panel is in the DOM with inactive ones `hidden`, and a
 * gradient defined inside a hidden subtree stops painting for any other copy
 * of the same id. So the id-bearing mocks stay out of this list: the track
 * map and speedo are in the hero's broadcast frame and the radar is in the
 * stint story. The Review mock (id `rvRoad`) appears here and nowhere else on
 * the hub. The VR cockpit takes its ids from useId, so it is safe anywhere.
 */
export type HubFeature = {
  /** Also the URL fragment: /apex-overlay-system#feature-<id> opens this tab. */
  id: string;
  /** The tab label. Short. */
  label: string;
  /** A few words in mono above the H3. */
  tag: string;
  /** The panel's H3, written in the words people search. */
  title: string;
  summary: string;
  /** Label | value rows, printed as a spec table. */
  specs: readonly (readonly [string, string])[];
  /** A small print line under the specs, where a feature needs one. */
  note?: string;
  visual: ReactNode;
  /** Resolved from the page registry, so a renamed path follows. */
  link?: { href: string; label: string };
};

type FeatureSource = Omit<HubFeature, "link"> & { page?: AioPageKey };

/** For widgets already on screen higher up the page: point at them. */
function InFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-5">
      <p className="max-w-xl text-sm text-muted">{children}</p>
      <a
        href="#broadcast"
        className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.18em] text-cyan hover:underline"
      >
        Back to the frame
        <ArrowUp size={14} aria-hidden />
      </a>
    </div>
  );
}

const SOURCES: FeatureSource[] = [
  {
    id: "overlays",
    label: "LMU overlays",
    tag: "OBS + in-game",
    title: "LMU overlays for OBS and over the sim",
    summary:
      "Every widget has two destinations, an OBS Browser Source and the in-game layer, and each is switched on its own. On stream the widgets are plain HTML drawn by the Chromium that OBS already runs, so nothing new starts.",
    specs: [
      ["Widgets", "Standings, relative, radar, speedo, tyres, fuel, weather and more, each with its own switch"],
      ["Renderer", "OBS's own browser source. No second browser"],
      ["Overhead", "No web fonts and no live blur. Built to cost the sim nothing"],
      ["LMU", "No plugin needed"],
      ["rFactor 2", "The plugin installs itself in one click"],
    ],
    visual: (
      <InFrame>
        Standings, race control, relative, speedo and track map are in the stream frame at the top
        of this page, placed where a broadcast puts them.
      </InFrame>
    ),
    page: "overlays",
  },
  {
    id: "vr",
    label: "VR headset",
    tag: "SteamVR",
    title: "LMU VR overlays, fixed in the cockpit",
    summary:
      "Your widgets inside the headset, each on its own panel, fixed in the cockpit where you put it rather than following your head. SteamVR draws the panels from outside the game, the way fpsVR draws its panels, so nothing is injected into LMU. In RaceRoom too, with the ranked rating columns in the headset.",
    specs: [
      ["Panels", "One per widget, placed by distance, height and side in 1 cm and 1° steps"],
      ["MFD", "Driven by your wheel's pit-menu buttons; hides itself after 3 to 20 s (LMU)"],
      ["Needs", "SteamVR, with LMU or RaceRoom started through SteamVR"],
    ],
    note: "SteamVR draws panels over the game, hands included, so place them clear of the wheel or fade them.",
    visual: <LazyVisual id="vr-cockpit" />,
    page: "vr",
  },
  {
    id: "race-engineer",
    label: "Voice race engineer",
    tag: "Push-to-talk",
    title: "A voice race engineer on push-to-talk",
    summary:
      "Bind one wheel button, press it and ask out loud: gap behind, fuel to the end, who's ahead, what the weather is doing. The answer comes back over radio effects in under a second, from your live telemetry.",
    specs: [
      ["Offline", "28 questions answered on your PC, free"],
      ["Free-form", "Sent to an AI engineer; your voice is transcribed locally"],
      ["Proactive calls", "A dial you set: off, essential or standard"],
    ],
    visual: <LazyVisual id="radio-calls" />,
    page: "race-engineer",
  },
  {
    id: "raceroom",
    label: "RaceRoom",
    tag: "Second sim",
    title: "RaceRoom overlays, radio and ranked tools",
    summary:
      "Pick RaceRoom on the sim chooser and the overlays, the race engineer, the league leaderboards, race review and coaching all work in RaceRoom Racing Experience. In ranked races every driver's rating and reputation are on the standings, with the change you'd take home if it finished now.",
    specs: [
      ["Plugin", "None: Apex reads RaceRoom directly"],
      ["Ranked", "RTG, R± and REP columns, and the Leaderboard Challenge's global board"],
      ["Engineer", "Incident points against the limit, penalties with their reason, rating at the flag"],
      ["Not in RaceRoom", "Setups, the team pit wall and force feedback"],
    ],
    visual: <LazyVisual id="r3e-standings" />,
    page: "raceroom",
  },
  {
    id: "mfd",
    label: "Working MFD",
    tag: "LMU only",
    title: "The LMU pit menu, driven from your wheel",
    summary:
      "The pit menu itself, readable row by row and changeable from a wheel button, a Stream Deck or a hotkey: tyres, fuel, pressures, ducts, wing, brake bias, TC, ABS and motor map.",
    specs: [
      ["Transport", "LMU's own REST API. The in-game MFD never has to be on screen"],
      ["Read-back", "Every value is read back from the game, so you see what LMU kept"],
      ["Key binding", "Unbound keys found and bound in one click, with a backup and an undo"],
    ],
    visual: <LazyVisual id="mfd" />,
    page: "overlays",
  },
  {
    id: "reference-pace",
    label: "Pace vs the aliens",
    tag: "Ohne Speed's numbers",
    title: "Your LMU pace, measured against the aliens",
    summary:
      "Your best lap as a live percentage of alien pace for your exact class and layout, on Ohne Speed's reference times, which are the ones the community trusts.",
    specs: [
      ["Bands", "Six, from Alien to Offline"],
      ["Scope", "Per class and layout. A Good in GT3 at Spa means Good, in GT3, at Spa"],
      ["Updates", "Live, as you improve"],
      ["League", "Feeds your Pace rank on the league board"],
    ],
    visual: <LazyVisual id="ref-pace" />,
    page: "telemetry",
  },
  {
    id: "setups",
    label: "Setups & optimiser",
    tag: "The garage, in a panel",
    title: "LMU setups: live editor, optimiser and community tunes",
    summary:
      "Every garage setting in an editor where changes land in the car instantly. Ask for more turn-in or rear stability and the engineer stages balanced, car-specific changes. Nothing is applied until you say so.",
    specs: [
      ["Optimiser", "Ten intent sliders; every change staged, reviewable and revertible"],
      ["Library", "Your real .svm files, kept where LMU can't overwrite them"],
      ["Community", "Setups sorted by proven pace, downloaded straight into the game"],
    ],
    visual: <LazyVisual id="setup-optimiser" />,
    page: "setups",
  },
  {
    id: "pit-wall",
    label: "Team pit wall",
    tag: "Endurance teams",
    title: "A live LMU pit wall for the whole crew",
    summary:
      "Timing, track map, live fuel strategy, per-corner tyres and brakes, weather and lap trends on one board. Team relay follows whoever is driving, and marks stale data as stale before anyone acts on it.",
    specs: [
      ["Strategy", "Replans from real consumption, with pit windows and the save target to reach them"],
      ["Layouts", "Engineer, Strategist and Car, one click apart"],
      ["Devices", "Team and Solo boards open in any browser: a phone, a tablet or another PC"],
    ],
    note: "Team relay needs each crew member to run Apex AIO on their own active subscription.",
    visual: <LazyVisual id="team-pit-wall" />,
    page: "pit-wall",
  },
  {
    id: "review",
    label: "Review & lap compare",
    tag: "Every lap you drove",
    title: "LMU telemetry review of every lap you've driven",
    summary:
      "Apex writes a file for every lap from the day you install it, and Review reads them all back without an account or an upload. A report per session shows your optimal lap and the time left on the table.",
    specs: [
      ["Traces", "Speed, pedals, gear and steering against distance, with a second lap underneath"],
      ["Per 500 m", "A chip saying what that stretch of road cost"],
      ["Consistency", "A spread in seconds, not a percentage score"],
    ],
    visual: <LazyVisual id="review-lap" />,
    page: "telemetry",
  },
  {
    id: "race-log",
    label: "Race log & replays",
    tag: "Incident review",
    title: "LMU incident review, one click from the replay",
    summary:
      "Every race LMU has saved results for, read back as a timeline: each contact and who it was with, track limits, penalties, damage and places gained and lost. Replay on any line opens the game's own replay five seconds before it.",
    specs: [
      ["Contacts", "Named, numbered and graded light or heavy"],
      ["Replay", "Camera on your car, then Previous and Next through the incidents"],
      ["Protests", "Copy as text, ready for Discord or a protest form"],
    ],
    visual: <LazyVisual id="race-log" />,
    page: "incident-review",
  },
  {
    id: "training",
    label: "Training mode",
    tag: "Ghost HUD",
    title: "Sim racing training overlays: chase a faster lap",
    summary:
      "Switch to Training mode in practice and the race overlays step aside for the training ones. Ghost HUD draws the lap you're chasing on the road ahead, a brake cue lights before each braking point, and corner analysis tells you what each corner cost.",
    specs: [
      ["Chase", "Your best lap, or a leaderboard lap with a driven line"],
      ["Widgets", "Ghost HUD, Brake Cue, Corner Analysis, Telemetry, Coach, Lap Strip, Focus"],
      ["Runs in", "Practice and test days, LMU and RaceRoom"],
    ],
    visual: <LazyVisual id="training" />,
    page: "training",
  },
  {
    id: "practice",
    label: "Practice coach",
    tag: "AI coach",
    title: "A practice coach, on screen and on the radio",
    summary:
      "The Practice tab scores every corner of every lap for braking, throttle, line and speed, gives you the AI coach's three takeaways and tracks your habits across sessions. Out on track, the live coach cues the corners costing you most.",
    specs: [
      ["Accuracy", "0 to 100, corner by corner, with the change since last time"],
      ["AI coach", "Ranks and words what the app measured; never adds a number"],
      ["Live coach", "Up to three corners, a cue before each, a debrief on the in-lap"],
    ],
    visual: <LazyVisual id="practice-tab" />,
    page: "practice",
  },
  {
    id: "lap-coach",
    label: "Lap coach",
    tag: "Review · Coach",
    title: "Where the gap is, and which laps are fair to chase",
    summary:
      "Compare a race or qualifying lap with a faster one and Review's Coach says where the time went, corner by corner and phase by phase. Show me steps through it on the map, and chips on the leaderboard flag laps set on less fuel, a cooler track or in another car.",
    specs: [
      ["Phases", "Braking, turn-in, mid-corner, exit and exit run"],
      ["Show me", "Each corner zoomed on the map and charts, step by step"],
      ["Fair chips", "Class, conditions, fuel, track and air temperature, tyres, car"],
    ],
    visual: <LazyVisual id="review-coach" />,
    page: "lap-coach",
  },
  {
    id: "track-map",
    label: "3D track maps",
    tag: "32 bundled",
    title: "3D LMU track maps with every car on them",
    summary:
      "The circuit as a raised 2.5-D ribbon lit by a single light, with a dot for every car in its class colour. Thirty-two LMU and WEC circuits ship in the box. Anywhere else is built from your first lap and cached.",
    specs: [
      ["Bundled", "32 LMU and WEC circuits"],
      ["Elsewhere", "Built from your first lap, so it works at circuits that don't exist yet"],
      ["Positions", "True world coordinates. A car running wide is drawn running wide"],
      ["Size", "About 40 KB a circuit, drawn once and blitted each frame"],
    ],
    visual: <InFrame>The track map is bottom right in the stream frame at the top of this page.</InFrame>,
    page: "overlays",
  },
  {
    id: "track-limits",
    label: "Track limits & pit timer",
    tag: "The sim's own numbers",
    title: "LMU track limits and pit-stop countdowns",
    summary:
      "Track limits in the stewards' own points: allowance left, what each cut was charged, and penalties named as they land. When the car stops in its box, a live countdown to release, built from the sim's own repair estimate.",
    specs: [
      ["Headline", "Counts down, because that's the number you act on"],
      ["Penalties", "DRIVE THROUGH, STOP-GO 10S and PENALTY SERVED"],
      ["Pit timer", "Repair and tyre time side by side, never guessed into one figure"],
    ],
    visual: <LazyVisual id="track-limits" />,
    page: "overlays",
  },
  {
    id: "streambot",
    label: "StreamBot & leaderboards",
    tag: "Stream + league",
    title: "A Twitch & YouTube StreamBot and league leaderboards",
    summary:
      "A bot that types in your Twitch and YouTube chat, and a league board built from every clean lap you drive. Practice and qualifying count, logged locally with the app's own clean-lap rule.",
    specs: [
      ["Commands", "Up to 50, plus timed messages, editable alerts and on-screen goals"],
      ["YouTube quota", "Tracked in a ledger, so a long stream can't run dry without warning"],
      ["League board", "Every member's best clean lap, filtered by track, class and car"],
    ],
    visual: <LazyVisual id="streambot" />,
  },
  {
    id: "rev-lights",
    label: "Rev lights & haptics",
    tag: "Peripherals · Beta",
    title: "Rev lights, bass shakers and pedal haptics",
    summary:
      "The Peripherals tab drives the rest of the rig from live telemetry, with Pit House and SimHub closed: rev lights on MOZA and Fanatec rims and SimHub-firmware bars, bass shakers on the seat and shakers on the pedals. In beta: switch Apex to the beta channel in Settings to use it.",
    specs: [
      ["MOZA", "Rim lights: rev bar, shift flash, limiter and flags. Tested on an R12 + KS"],
      ["Fanatec", "Rim rev lights, new and not yet tried on every rim"],
      ["Shakers", "Gear shifts, kerbs, engine, ABS, lock-ups, wheelspin and impacts"],
    ],
    visual: <LazyVisual id="peripherals" />,
    page: "peripherals",
  },
  {
    id: "force-feedback",
    label: "Force feedback",
    tag: "Wheel tab · Alpha",
    title: "Le Mans Ultimate force feedback, from telemetry",
    summary:
      "The Wheel tab runs MyFFB to build LMU's force feedback from the car's live telemetry, with real-car effects and auto strength that learns each car. An early alpha: switch it on with the car stationary and keep the output limit low.",
    specs: [
      ["Sim", "Le Mans Ultimate only"],
      ["Needs", "vJoy, and a DirectInput force feedback wheelbase"],
      ["Safety", "Output limit starts at 30%; nothing is sent until you calibrate"],
    ],
    visual: <LazyVisual id="wheel-tab" />,
    page: "force-feedback",
  },
];

export const HUB_FEATURES: readonly HubFeature[] = SOURCES.map(({ page, ...feature }) => {
  if (!page) return feature;
  const target = getAioPage(page);
  return { ...feature, link: { href: target.path, label: `More on ${target.breadcrumb}` } };
});
