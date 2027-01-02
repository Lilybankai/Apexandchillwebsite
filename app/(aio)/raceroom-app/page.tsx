import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTopicJsonLd } from "@/components/aio/AioTopicJsonLd";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { LeaderboardChallengeMock, R3eStandingsMock } from "@/components/aio/mocks/RaceRoomMocks";
import { getAioPage, type AioPageKey } from "@/lib/aio-pages";
import { buildAioPageMetadata } from "@/lib/aio-seo";

export const metadata = buildAioPageMetadata("raceroom");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

const FEATURES = [
  "RaceRoom overlays for OBS and in-game, in the Apex style",
  "Live ranked rating and reputation for every driver, with a projected change",
  "The Leaderboard Challenge's global board, live in the standings",
  "League leaderboards per RaceRoom layout and class",
  "RaceRoom races in Review, completed from RaceRoom's published result",
  "A push-to-talk race engineer that calls incident points and penalties",
  "Training mode, the practice coach and the lap coach in RaceRoom practice",
  "No plugin: reads RaceRoom directly while it runs",
];

/** What each part of the app does in RaceRoom, and the page that covers it. */
const PARTS: { key: AioPageKey; title: string; body: string }[] = [
  {
    key: "r3e-overlays",
    title: "RaceRoom overlays",
    body: "Standings, relative, delta, track map, radar, tyres with live temperatures, fuel, damage, inputs and a pit panel, for OBS or over the game.",
  },
  {
    key: "r3e-vr",
    title: "RaceRoom VR overlays",
    body: "The same widgets on panels inside your headset, through SteamVR: rating and reputation, radar, track map and tyre temps, each fixed in the cockpit.",
  },
  {
    key: "r3e-race-engineer",
    title: "RaceRoom race engineer",
    body: "Incident points against the limit, cut warnings, penalties with their reason and your projected rating at the flag, on push-to-talk.",
  },
  {
    key: "r3e-telemetry",
    title: "Telemetry and leaderboards",
    body: "League boards per layout and class, your live rank in the Leaderboard Challenge, and every race and lap in Review.",
  },
  {
    key: "training",
    title: "Training mode",
    body: "Chase a faster lap in practice, test days and the Leaderboard Challenge: Ghost HUD, a brake cue, corner analysis and a lap strip.",
  },
  {
    key: "practice",
    title: "Practice coach",
    body: "Accuracy corner by corner, the AI coach's three takeaways, your habits across sessions and cues on the radio before each corner.",
  },
  {
    key: "peripherals",
    title: "Rev lights and shakers (beta)",
    body: "MOZA and Fanatec rev lights, SimHub-compatible bars, bass shakers and pedal haptics, driven from RaceRoom's telemetry. In beta: switch Apex to the beta channel in Settings to use it.",
  },
];

const SETUP_STEPS = [
  {
    title: "Pick RaceRoom",
    body: "Choose RaceRoom on the sim chooser when Apex opens, or from the sim chip at the top of the app. Tick Remember my choice to skip the question.",
  },
  {
    title: "Start RaceRoom",
    body: "Nothing to install into the game and no plugin. Apex reads RaceRoom's own shared memory while it runs on the same PC, and finds your install for car and track names.",
  },
  {
    title: "Drive",
    body: "The overlays read RaceRoom live, in OBS and over the game. Ranked ratings, the Leaderboard Challenge board and race results are read from RaceRoom's public pages. No login needed.",
  },
];

/** Honest about what stays Le Mans Ultimate only. */
const NOT_IN_R3E: { what: string; why: string }[] = [
  { what: "Changing the pit menu", why: "RaceRoom has no way for an app to set it. The RaceRoom Pit panel reads it instead." },
  { what: "Setups and the setup optimiser", why: "Built around LMU's garage. Not offered in RaceRoom mode." },
  { what: "Team pit wall and relay", why: "RaceRoom has no team events to relay." },
  { what: "Force feedback (Wheel tab)", why: "MyFFB drives Le Mans Ultimate. The Wheel tab says so in RaceRoom." },
  { what: "Reference pace against the aliens", why: "Ohne Speed's reference times are LMU laps." },
  { what: "Weather", why: "RaceRoom publishes none, so every lap counts as dry." },
];

const PAGE_FAQ = [
  {
    q: "Does Apex AIO need a RaceRoom plugin?",
    a: "No. Apex reads RaceRoom's shared memory, which the game publishes by itself while it runs. Nothing is installed into the game and no setting in RaceRoom needs changing. Apex has to run on the same PC as RaceRoom.",
  },
  {
    q: "Can Apex AIO show my RaceRoom rating and reputation?",
    a: "Yes. In ranked races the standings and relative show every driver's rating and reputation, and the rating each would gain or lose if the race finished in the current order. The rating projection is usually within a few per cent of RaceRoom's own figure. The reputation projection uses RaceRoom's formula, so it is exact, but it needs the layout's corner count: where that isn't known yet, no reputation projection is shown rather than a guess.",
  },
  {
    q: "Does it work in the RaceRoom Leaderboard Challenge?",
    a: "Yes. In the Leaderboard Challenge the standings become the global leaderboard for the track and class: where your best lap ranks right now, and where you would rank if you beat it. Training mode and the practice coach also treat the Leaderboard Challenge as practice.",
  },
  {
    q: "Which RaceRoom features are missing compared with Le Mans Ultimate?",
    a: "Setups, the Fuel tab, the team pit wall, force feedback and LMU's reference pace are Le Mans Ultimate only. The pit panel reads RaceRoom's pit menu but can't change it, because RaceRoom gives apps no way to. RaceRoom publishes no weather. Everything else on this page works in both.",
  },
  {
    q: "Is RaceRoom included in the subscription?",
    a: "Yes. There is one plan, and it covers both sims: switch between Le Mans Ultimate and RaceRoom from the sim chip at the top of the app whenever you like.",
  },
];

export default function RaceRoomAppPage() {
  return (
    <>
      <AioTopicJsonLd page="raceroom" features={FEATURES} />

      <AioPageHero
        kicker="Apex AIO · RaceRoom Racing Experience · R3E"
        title={
          <>
            RaceRoom App: <span className="text-gradient">Overlays, Radio &amp; Ranked</span>
          </>
        }
        lead={
          <>
            Apex AIO in RaceRoom Racing Experience. Pick RaceRoom on the sim chooser and the{" "}
            <strong className="text-ink">overlays</strong>, the{" "}
            <strong className="text-ink">voice race engineer</strong>, the league{" "}
            <strong className="text-ink">leaderboards</strong>, race review and coaching all work in RaceRoom, in the
            same look. In ranked races every driver&apos;s rating and reputation are on the standings, with the change
            you&apos;d take home if the race ended now.
          </>
        }
        stats={[
          { value: "0", label: "Plugins to install" },
          { value: "RTG · REP", label: "Live in ranked" },
          { value: "1", label: "Plan, both sims" },
        ]}
        points={["Reads RaceRoom directly", "Real track map and radar", "Coaching in practice and test days"]}
        visual={<R3eStandingsMock />}
        visualCaption="Overlay · Standings · RaceRoom ranked"
      />

      {/* 01 · Everything in RaceRoom: one card per part, each to its page */}
      <section id="features" className="container-rail scroll-mt-aio py-20">
        <SectionHeading
          index="01"
          label="RaceRoom · What's in it"
          title="What Apex AIO does in RaceRoom"
          lead="The same app you'd use in Le Mans Ultimate, reading RaceRoom instead. Each part has a page of its own."
        />
        <ul className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {PARTS.map((part) => {
            const page = getAioPage(part.key);
            return (
              <li key={part.key} className="bg-base">
                <Link href={page.path} className="group flex h-full flex-col p-6 transition-colors hover:bg-surface/40">
                  <h3 className="font-display text-xl font-bold uppercase tracking-wide text-ink group-hover:text-cyan">
                    {part.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-muted">{part.body}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-cyan">
                    {page.breadcrumb}
                    <ArrowRight size={13} aria-hidden className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {/* 02 · Ranked: prose on the left, the Leaderboard Challenge board on the right */}
      <section id="ranked" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading
              index="02"
              label="Ranked · Rating and reputation"
              title="Your RaceRoom rating and reputation, live"
            />
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
              <p>
                In a ranked race the standings and relative carry three columns: each driver&apos;s{" "}
                <strong className="text-ink">rating</strong>, the change they&apos;d take if the race finished in this
                order, and their <strong className="text-ink">reputation</strong>. Overtake someone and you watch your
                projected gain climb.
              </p>
              <p>
                The ratings are read from RaceRoom&apos;s public rating pages, at most once every five minutes a driver.
                The rating projection is worked out from the running order and is usually within a few per cent of
                what RaceRoom gives you. Reputation follows RaceRoom&apos;s own formula; on a layout whose corner count Apex doesn&apos;t
                know yet, it shows no projection rather than a guess.
              </p>
              <p>
                In ranked qualifying, the <strong className="text-ink">Leaderboard Challenge</strong>, the standings turn
                into the global board for the track and class, so you can see where your lap ranks and where the next lap
                would put you. After the race, the{" "}
                <Link href={getAioPage("r3e-telemetry").path} className="text-cyan hover:underline">
                  race review
                </Link>{" "}
                fills in your rating and reputation change from RaceRoom&apos;s published result.
              </p>
            </div>
          </div>
          <Reveal delay={100} className="lg:col-span-5">
            <LeaderboardChallengeMock />
          </Reveal>
        </div>
      </section>

      {/* 03 · Set-up: three steps, left to right */}
      <section id="setup" className="container-rail scroll-mt-aio py-20">
        <SectionHeading
          index="03"
          label="Set-up · No plugin"
          title="How to set up Apex AIO for RaceRoom"
          lead="There is nothing to install into the game. If RaceRoom runs on the PC Apex is on, that's it."
        />
        <ol className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-3">
          {SETUP_STEPS.map((step, i) => (
            <li key={step.title} className="bg-base p-6">
              <span className="font-mono text-[11px] tabular-nums tracking-[0.24em] text-cyan">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold uppercase tracking-wide text-ink">{step.title}</h3>
              <p className="mt-2 text-sm text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 04 · What stays LMU only, said plainly */}
      <section id="limits" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              index="04"
              label="Good to know"
              title="What isn't in RaceRoom"
              lead={
                <>
                  A few parts of Apex AIO need data or controls RaceRoom doesn&apos;t publish, so they stay{" "}
                  <Link href={getAioPage("overview").path} className="text-cyan hover:underline">
                    Le Mans Ultimate only
                  </Link>
                  . Everything else works in both.
                </>
              }
            />
          </div>
          <ul className="border-t border-line lg:col-span-7">
            {NOT_IN_R3E.map((row) => (
              <li key={row.what} className="grid grid-cols-[1.5rem_1fr] gap-3 border-b border-line py-4">
                <Minus size={16} aria-hidden className="mt-1 text-subtle" />
                <div>
                  <p className="font-semibold text-ink">{row.what}</p>
                  <p className="mt-0.5 text-sm text-muted">{row.why}</p>
                </div>
              </li>
            ))}
            <li className="grid grid-cols-[1.5rem_1fr] gap-3 border-b border-line py-4">
              <Check size={16} aria-hidden className="mt-1 text-success" />
              <p className="text-sm text-muted">
                Everything else above: overlays, the engineer, boards, Review, coaching, VR panels through SteamVR, and
                your rig&apos;s lights and shakers (in beta).
              </p>
            </li>
          </ul>
        </div>
      </section>

      <AioFaq items={PAGE_FAQ} heading="RaceRoom questions" />

      <AioRelatedPages current="raceroom" />

      <AioTrialCta body="RaceRoom and Le Mans Ultimate are both in the one subscription: overlays, the engineer, coaching and the leaderboards. Install it before your next ranked race." />
    </>
  );
}
