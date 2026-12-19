import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTopicJsonLd } from "@/components/aio/AioTopicJsonLd";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { RadioLog, type RadioLine } from "@/components/aio/mocks/AppChrome";
import { getAioPage } from "@/lib/aio-pages";
import { buildAioPageMetadata } from "@/lib/aio-seo";

export const metadata = buildAioPageMetadata("r3e-race-engineer");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

const FEATURES = [
  "Incident points called against the limit as they land",
  "Cut warnings as you near the incident limit",
  "Penalties with their reason, and when they're served",
  "Flags, the start and the last lap",
  "Your projected rating and reputation change at the flag",
  "Push-to-talk questions on incidents, penalties, damage, fuel, rating, gaps and tyres",
];

const RADIO: RadioLine[] = [
  { who: "eng", text: "Plus four, contact. 8 of 30.", tag: "Incident" },
  { who: "you", text: "How many incident points have I got?" },
  { who: "eng", text: "Eight of thirty. Twenty-two to the limit.", tag: "Answer" },
  { who: "eng", text: "Drive-through, for cutting. Box this lap or next.", tag: "Penalty" },
  { who: "you", text: "What's damaged?" },
  { who: "eng", text: "Aero's hurt, the engine and gearbox are fine.", tag: "Answer" },
  { who: "eng", text: "Chequered flag, P4. That should be plus fourteen on your rating.", tag: "Flag" },
];

/** What he says without being asked, in the order a race brings them. */
const CALLS: { title: string; body: string }[] = [
  {
    title: "Incident points",
    body: "Each new incident with its points and what it was for, against the session's limit: \"Plus four, contact. 8 of 30.\"",
  },
  {
    title: "Cut warnings",
    body: "A warning as cuts pile up, at most one every 45 seconds, and again as you pass 70% and 90% of the limit.",
  },
  {
    title: "Near the limit",
    body: "Points that land within seconds of the last call wait and are said together, so the radio never jumps from 21 of 30 to a disqualification.",
  },
  {
    title: "Penalties",
    body: "Each penalty with its reason, and the call when it's served. Disqualification, black flag and warnings too.",
  },
  {
    title: "Flags and the race",
    body: "The start, the blue flag, gaining places under yellow, and the last lap, worked out from the clock.",
  },
  {
    title: "At the flag",
    body: "In ranked races, your projected rating and reputation change as you cross the line.",
  },
];

const ASK = [
  ["Incidents", "Points so far, and how many to the limit"],
  ["Penalties", "What you owe, and why"],
  ["Damage", "Engine, gearbox, aero and suspension, each on its own"],
  ["Fuel", "Use per lap and laps left"],
  ["Rating", "Your projected change if it finished now"],
  ["Race", "Position, gaps, laps, sector times"],
  ["Car", "Tyres, pressures, traction control on or off"],
] as const;

const PAGE_FAQ = [
  {
    q: "Is there a race engineer app for RaceRoom?",
    a: "Apex AIO has one. Pick RaceRoom on the sim chooser and the Engineer tab works in RaceRoom: hold your push-to-talk button, ask about incidents, penalties, damage, fuel or your rating, and he answers from live telemetry. He also calls incident points, penalties, flags and your rating at the flag without being asked.",
  },
  {
    q: "Does the engineer count RaceRoom incident points?",
    a: "Yes. Every new incident is called with its points and what it was for, against the session's limit, and he warns you as you get close to it. Points that arrive within a few seconds of the last call are held and said together, so nothing is dropped near the limit.",
  },
  {
    q: "Is the engineer always listening?",
    a: "No. The microphone only opens while you hold your bound push-to-talk button. There's no wake word and no open mic.",
  },
  {
    q: "What can't the engineer answer in RaceRoom?",
    a: "Questions about virtual energy, the fuel ratio, hybrid, brake bias, brake wear and the weather are Le Mans Ultimate only, because RaceRoom doesn't publish that data. The practice pace reminders are LMU only too.",
  },
];

export default function RaceRoomRaceEngineerPage() {
  return (
    <>
      <AioTopicJsonLd page="r3e-race-engineer" features={FEATURES} />

      <AioPageHero
        kicker="Apex AIO · RaceRoom · Race engineer"
        title={
          <>
            RaceRoom Race Engineer <span className="text-gradient">on Push-to-Talk</span>
          </>
        }
        lead={
          <>
            A voice race engineer for RaceRoom Racing Experience. He calls{" "}
            <strong className="text-ink">incident points</strong> against the limit as they land, warns you before you
            run out of them, reads out <strong className="text-ink">penalties</strong> with their reason, and tells you
            your projected <strong className="text-ink">rating</strong> at the flag. Hold a wheel button to ask him
            anything from the list below.
          </>
        }
        stats={[
          { value: "6", label: "Kinds of call" },
          { value: "PTT", label: "Mic only when held" },
          { value: "0", label: "Plugins" },
        ]}
        points={["Incident points as they land", "Penalties with the reason", "Rating at the flag"]}
        visual={<RadioLog title="Engineer · RaceRoom" lines={RADIO} label="Example RaceRoom race engineer radio" />}
        frame={false}
      />

      {/* 01 · The calls */}
      <section id="calls" className="container-rail scroll-mt-aio py-20">
        <SectionHeading
          index="01"
          label="Radio · Unprompted"
          title="RaceRoom incident points and penalties, called on the radio"
          lead="RaceRoom's ranked races are decided by incident points as much as by pace. He keeps count for you, so you never have to look."
        />
        <ol className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
          {CALLS.map((c, i) => (
            <li key={c.title} className="bg-base p-6">
              <span className="font-mono text-[11px] tabular-nums tracking-[0.24em] text-cyan">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-display text-xl font-bold uppercase tracking-wide text-ink">{c.title}</h3>
              <p className="mt-2 text-sm text-muted">{c.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 02 · Push-to-talk questions */}
      <section id="ask" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              index="02"
              label="Push-to-talk · Ask"
              title="Ask your RaceRoom engineer"
              lead={
                <>
                  Bind a wheel button, hold it and talk. The engineer is the same one as in{" "}
                  <Link href={getAioPage("race-engineer").path} className="text-cyan hover:underline">
                    Le Mans Ultimate
                  </Link>
                  , answering from RaceRoom&apos;s live data.
                </>
              }
            />
          </div>
          <Reveal delay={100} className="lg:col-span-7">
            <dl className="border-t border-line">
              {ASK.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-line py-3">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan">{label}</dt>
                  <dd className="text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-sm text-subtle">
              Not in RaceRoom: virtual energy, fuel ratio, hybrid, brake bias, brake wear and weather, which RaceRoom
              doesn&apos;t publish.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 03 · Practice: the coach on the same radio */}
      <section id="practice" className="container-rail scroll-mt-aio py-20">
        <SectionHeading
          index="03"
          label="Practice · The same radio"
          title="A practice coach on the same radio"
          lead={
            <>
              In RaceRoom practice, test days and the Leaderboard Challenge, the{" "}
              <Link href={getAioPage("practice").path} className="text-cyan hover:underline">
                live practice coach
              </Link>{" "}
              uses this radio to cue the corners costing you most, one short line on the straight before each. In a race
              he goes back to being your engineer.
            </>
          }
        />
      </section>

      <AioFaq items={PAGE_FAQ} heading="RaceRoom engineer questions" className="border-t border-line" />

      <AioRelatedPages current="r3e-race-engineer" />

      <AioTrialCta body="The RaceRoom race engineer, the overlays and the leaderboards are all in the one subscription, with everything for Le Mans Ultimate too." />
    </>
  );
}
