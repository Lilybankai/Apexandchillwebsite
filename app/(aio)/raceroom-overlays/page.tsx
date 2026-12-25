import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTopicJsonLd } from "@/components/aio/AioTopicJsonLd";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { SpecSheet } from "@/components/aio/mocks/AppChrome";
import { R3ePitMock, R3eStandingsMock } from "@/components/aio/mocks/RaceRoomMocks";
import { getAioPage } from "@/lib/aio-pages";
import { buildAioPageMetadata } from "@/lib/aio-seo";

export const metadata = buildAioPageMetadata("r3e-overlays");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

const FEATURES = [
  "RaceRoom standings and relative with rating, projected rating change and reputation",
  "Track map and radar from every car's real position",
  "Tyre temperatures live on track",
  "Track limits with the time to give back, counting down",
  "A RaceRoom Pit panel: pit window, minimum stop, the planned service and the stop's progress",
  "Inputs traces that show where ABS and traction control worked",
  "Every widget as an OBS Browser Source or over the game",
];

/** Every widget offered in RaceRoom mode, with what it does there. */
const WIDGETS: { name: string; body: string }[] = [
  { name: "Standings", body: "Class groups, gaps, best laps, places gained, and RTG, R± and REP in ranked." },
  { name: "Relative", body: "The cars around you on track, with rating and reputation too." },
  { name: "Delta & pace delta", body: "Your lap against your best as you drive it." },
  { name: "Track map", body: "Every car where RaceRoom says it is, not where it's guessed to be." },
  { name: "Radar", body: "Cars alongside and behind, from real positions." },
  { name: "Tyre temps", body: "Live temperatures on track, because RaceRoom publishes them." },
  { name: "Fuel", body: "Use per lap and laps left, and a note when fuel use is off for the session." },
  { name: "Damage", body: "What's hurt, read from the car." },
  { name: "Inputs & speedo", body: "Throttle, brake and steering traces, gear, speed and revs." },
  { name: "Track limits", body: "Cuts, and how much time you still owe back." },
  { name: "Race control", body: "Flags, the start and the last lap." },
  { name: "RaceRoom Pit", body: "Pit window, pit lane, the planned service and the stop itself." },
];

const PIT_SPEC = [
  ["Shows", "Pit window, pit lane, minimum stop, penalty"],
  ["Service", "Fuel, fronts, rears, body, wings, suspension"],
  ["During the stop", "The crew's progress, then RELEASED"],
  ["Appears", "In the pit lane, or always, from a binding"],
  ["Changes the menu", "No: RaceRoom gives apps no way to"],
] as const;

const PAGE_FAQ = [
  {
    q: "How do I add RaceRoom overlays to OBS?",
    a: "Every Apex widget has its own OBS Browser Source address on its page in the Overlays tab. Add a Browser Source in OBS, paste the address, and the widget draws inside OBS's own browser, so no second app window is captured. The same widgets can also be drawn over the game itself for drivers who don't stream.",
  },
  {
    q: "Is the RaceRoom track map real or estimated?",
    a: "Real. RaceRoom publishes every car's position in the world, and Apex draws the map and radar from those positions, to within about half a metre. A car running wide is drawn running wide. Your own ghost in the Leaderboard Challenge is left off the map.",
  },
  {
    q: "Why does the RaceRoom Pit panel show an old plan?",
    a: "RaceRoom only shares the pit plan while its pit menu is open in the car, so the panel shows the last plan it saw. Open the menu once after a change and the panel catches up. It reads the menu; it can't change it, because RaceRoom has no way for an app to set it.",
  },
  {
    q: "How does Apex show a slow-down penalty for cutting in RaceRoom?",
    a: "The Track Limits widget reads GIVE BACK with the seconds you still owe, for example GIVE BACK 0.6s, and counts down as you lift, so you know when it's done. With a drive-through owed as well, it reads GIVE BACK 0.6s + DT.",
  },
  {
    q: "Why does the ABS line follow my brake pedal in RaceRoom?",
    a: "RaceRoom only says that ABS is working, not how much brake it is taking off. So while ABS is working, the inputs trace draws it at your brake pedal's height, which shows where ABS was active in each braking zone without jumping to full height. Traction control works the same way on the throttle.",
  },
];

export default function RaceRoomOverlaysPage() {
  return (
    <>
      <AioTopicJsonLd page="r3e-overlays" features={FEATURES} />

      <AioPageHero
        kicker="Apex AIO · RaceRoom · Overlays"
        title={
          <>
            RaceRoom Overlays <span className="text-gradient">for OBS &amp; In-Game</span>
          </>
        }
        lead={
          <>
            RaceRoom overlays in the Apex style: <strong className="text-ink">standings</strong> and{" "}
            <strong className="text-ink">relative</strong> with every driver&apos;s ranked rating and reputation, a{" "}
            <strong className="text-ink">track map and radar</strong> built from real car positions, live tyre
            temperatures, fuel, damage, inputs and a pit panel. Use them as OBS Browser Sources for your stream, or
            drawn over the game.
          </>
        }
        stats={[
          { value: "12", label: "Widget types" },
          { value: "~0.5 m", label: "Map accuracy" },
          { value: "0", label: "Plugins" },
        ]}
        points={["Rating, R± and reputation columns", "Real track map and radar", "Same look as LMU"]}
        visual={<R3eStandingsMock />}
        visualCaption="Overlay · Standings · RaceRoom ranked"
      />

      {/* 01 · The widgets, as a list */}
      <section id="widgets" className="container-rail scroll-mt-aio py-20">
        <SectionHeading
          index="01"
          label="RaceRoom · Widgets"
          title="Every RaceRoom overlay in the app"
          lead={
            <>
              Each has its own switch, its own background opacity and two destinations: an OBS Browser Source and the
              in-game layer. They look exactly as they do in{" "}
              <Link href={getAioPage("overlays").path} className="text-cyan hover:underline">
                Le Mans Ultimate
              </Link>
              . In a headset they go on panels in the cockpit instead: see{" "}
              <Link href={getAioPage("r3e-vr").path} className="text-cyan hover:underline">
                RaceRoom VR overlays
              </Link>
              .
            </>
          }
        />
        <ul className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {WIDGETS.map((w) => (
            <li key={w.name} className="bg-base p-5">
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-ink">{w.name}</h3>
              <p className="mt-1 text-sm text-muted">{w.body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* 02 · Ranked columns */}
      <section id="rating" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading index="02" label="Ranked · Standings" title="A RaceRoom rating overlay on the standings" />
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
              <p>
                In ranked races the standings and relative add three columns. <strong className="text-ink">RTG</strong>{" "}
                is each driver&apos;s RaceRoom rating, <strong className="text-ink">R±</strong> what they&apos;d gain or
                lose if the race finished in this order, and <strong className="text-ink">REP</strong> their reputation.
              </p>
              <p>
                A driver who has never raced ranked shows RaceRoom&apos;s starting 1500 rating and 70 reputation. Each
                column can be switched off on the widget&apos;s page in Overlays if you&apos;d rather not see it on
                stream.
              </p>
              <p className="text-[1rem]">
                How the projection is worked out, and how close it gets, is on the{" "}
                <Link href={getAioPage("raceroom").path} className="text-cyan hover:underline">
                  RaceRoom app page
                </Link>
                .
              </p>
            </div>
          </div>
          <div className="lg:col-span-6">
            <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-ink">
              Track map and radar from real positions
            </h3>
            <p className="mt-3 text-muted">
              RaceRoom publishes where every car is in the world, so the map and radar don&apos;t have to estimate. Apex
              checked the axes against RaceRoom&apos;s own layout outlines, and draws every car within about half a
              metre. In the Leaderboard Challenge your own ghost car is left off.
            </p>
            <h3 className="mt-8 font-display text-2xl font-bold uppercase tracking-wide text-ink">
              Track limits that tell you what to give back
            </h3>
            <p className="mt-3 text-muted">
              Cut a corner and pick up a slow-down, and the Track Limits widget reads{" "}
              <span className="font-mono text-ink">GIVE BACK 0.6s</span>, counting down as you lift. With a drive-through
              owed too, it says <span className="font-mono text-ink">GIVE BACK 0.6s + DT</span>. The{" "}
              <Link href={getAioPage("r3e-race-engineer").path} className="text-cyan hover:underline">
                race engineer
              </Link>{" "}
              calls the incident points on the radio.
            </p>
          </div>
        </div>
      </section>

      {/* 03 · The pit panel: spec on the left, the panel on the right */}
      <section id="pit-panel" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading
              index="03"
              label="RaceRoom Pit"
              title="A RaceRoom pit stop panel"
              lead="It comes up by itself in the pit lane: whether the pit window is open and when it closes, the pit lane limit, the minimum stop, any penalty to serve, what the pit menu will do at your stop and the damage each repair would fix. During the stop it follows the crew and tells you when you're released."
            />
            <SpecSheet title="RaceRoom Pit · spec" rows={PIT_SPEC} />
            <p className="mt-4 text-sm text-subtle">
              RaceRoom shares the pit plan only while its menu is open in the car, so the panel shows the last plan it
              saw. Some of its rows were built from RaceRoom&apos;s published data format and are still being checked
              against real stops.
            </p>
          </div>
          <Reveal delay={100} className="lg:col-span-5">
            <R3ePitMock />
          </Reveal>
        </div>
      </section>

      <AioFaq items={PAGE_FAQ} heading="RaceRoom overlay questions" className="border-t border-line" />

      <AioRelatedPages current="r3e-overlays" />

      <AioTrialCta body="The RaceRoom overlays come with the race engineer, the leaderboards and the coaching, and with everything for Le Mans Ultimate. One subscription." />
    </>
  );
}
