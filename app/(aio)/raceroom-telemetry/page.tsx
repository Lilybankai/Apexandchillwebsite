import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTopicJsonLd } from "@/components/aio/AioTopicJsonLd";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { LeaderboardChallengeMock, R3eLeagueBoardMock, R3eRaceReviewMock } from "@/components/aio/mocks/RaceRoomMocks";
import { getAioPage } from "@/lib/aio-pages";
import { buildAioPageMetadata } from "@/lib/aio-seo";

export const metadata = buildAioPageMetadata("r3e-telemetry");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

const FEATURES = [
  "League leaderboards for RaceRoom, one board per track layout and class",
  "Compare your lap with anyone's board lap",
  "Your live rank on the Leaderboard Challenge's global board",
  "RaceRoom races in Review: classification, laps, positions and incidents",
  "Ranked races completed from RaceRoom's published result, rating and reputation included",
  "Every lap recorded on your PC, for Review, the practice coach and training mode",
];

const RACE_SOURCES: { title: string; body: string }[] = [
  {
    title: "The game's results file",
    body: "The full field, places, lap times, invalid laps and the best lap, read from the file RaceRoom writes after a race.",
  },
  {
    title: "RaceRoom's published result",
    body: "For ranked races, when you're online: the grid, places lap by lap, everyone's rating and reputation before and after, and incident points by type.",
  },
  {
    title: "Apex's own recorder",
    body: "What the files don't hold: your pit stops, flags, damage and penalties, recorded live while you drove.",
  },
];

const PAGE_FAQ = [
  {
    q: "Is there a RaceRoom telemetry app that records every lap?",
    a: "Apex AIO records every lap you drive in RaceRoom on your own PC, with no account and no upload. Review reads them back with your races, the practice coach scores them corner by corner, and the lap coach compares them with a faster lap. Comparing against someone else's lap from the leaderboard needs you to be signed in.",
  },
  {
    q: "Are these RaceRoom's own leaderboards?",
    a: "The Leaderboard tab is your league's own board, kept by Apex: the best clean laps of the drivers in it, one board per RaceRoom layout and class, separate from the Le Mans Ultimate boards. RaceRoom's global board is a different thing; in the Leaderboard Challenge the standings overlay shows it live.",
  },
  {
    q: "Can RaceRoom lap records post to Discord?",
    a: "Yes, if your league's Discord server is connected. Posting is switched on per channel, and RaceRoom starts switched off, so nothing posts until the server owner ticks RaceRoom for a channel.",
  },
  {
    q: "Why does a RaceRoom race show up late or incomplete in Review?",
    a: "Sometimes RaceRoom writes its results file at the start of a race and never updates it. For a race with other people in it, Apex then looks for RaceRoom's published result from within the next three hours and rebuilds the race from that. Offline races against the AI use the game's own session report instead.",
  },
  {
    q: "Does reference pace work in RaceRoom?",
    a: "No. The alien reference times behind the Reference Pace widget are Le Mans Ultimate laps, so the RaceRoom boards have no pace bands. Your gap to the league's fastest fair lap is in the Practice tab instead.",
  },
];

export default function RaceRoomTelemetryPage() {
  return (
    <>
      <AioTopicJsonLd page="r3e-telemetry" features={FEATURES} />

      <AioPageHero
        kicker="Apex AIO · RaceRoom · Review · Leaderboards"
        title={
          <>
            RaceRoom Telemetry <span className="text-gradient">&amp; Leaderboards</span>
          </>
        }
        lead={
          <>
            An R3E telemetry app that is already recording: every lap you drive in RaceRoom is kept on your PC. Your
            league gets its own <strong className="text-ink">RaceRoom leaderboard</strong> for every layout and class,
            the <strong className="text-ink">Leaderboard Challenge</strong> shows where your lap ranks in the world
            while you drive it, and every race lands in <strong className="text-ink">Review</strong> with the result,
            your laps and your rating change.
          </>
        }
        stats={[
          { value: "1", label: "Board per layout and class" },
          { value: "Live", label: "Global rank in the LC" },
          { value: "0", label: "Uploads to review" },
        ]}
        points={["Every lap, kept locally", "League boards apart from LMU", "Ranked results with rating and reputation"]}
        visual={<R3eLeagueBoardMock />}
        visualCaption="Leaderboard tab · RaceRoom"
      />

      {/* 01 · League leaderboards */}
      <section id="leaderboards" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading index="01" label="Leaderboards · Your league" title="RaceRoom leaderboards for your league" />
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
              <p>
                RaceRoom has its own tab on the Leaderboard page: the best clean laps of everyone in your league, with{" "}
                <strong className="text-ink">one board per track layout and class</strong>, kept apart from the Le Mans
                Ultimate boards. Filter by class, find your own row, and open anyone&apos;s lap to compare it with yours.
              </p>
              <p>
                Records and personal bests can post to your league&apos;s Discord. It&apos;s set per channel and off for
                RaceRoom until a server owner switches it on.
              </p>
              <p>
                Want to know which of those laps are worth chasing? The{" "}
                <Link href={getAioPage("lap-coach").path} className="text-cyan hover:underline">
                  lap coach
                </Link>{" "}
                marks the ones set on less fuel, in another class or on a different track, and picks the fairest.
              </p>
            </div>
          </div>
          <Reveal delay={100} className="lg:col-span-5 lg:pt-24">
            <LeaderboardChallengeMock />
            <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-subtle">
              In the Leaderboard Challenge, the standings overlay is the global board.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 02 · Races in Review */}
      <section id="race-review" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              index="02"
              label="Review · Races"
              title="Every RaceRoom race, reviewed"
              lead="Each race shows the classification, your laps, your positions through the race and your incidents. A ranked race is completed from RaceRoom's published result, with your rating and reputation change."
            />
            <ol className="border-t border-line">
              {RACE_SOURCES.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2.5rem_1fr] gap-3 border-b border-line py-4">
                  <span className="font-mono text-xs tabular-nums text-subtle">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-[1rem] font-semibold uppercase tracking-wide text-ink">{s.title}</h3>
                    <p className="mt-1 text-sm text-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <Reveal delay={100} className="lg:col-span-7">
            <R3eRaceReviewMock />
          </Reveal>
        </div>
      </section>

      {/* 03 · Laps: what the recorded laps feed */}
      <section id="laps" className="container-rail scroll-mt-aio py-20">
        <SectionHeading
          index="03"
          label="Laps · Telemetry"
          title="RaceRoom lap telemetry, for coaching"
          lead="The laps Apex records in RaceRoom are what its coaching reads. Nothing to switch on: they are there from your first session."
        />
        <ul className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-3">
          {(
            [
              ["practice", "Practice coach", "Accuracy corner by corner against your best or a board lap, your habits across sessions, and the AI coach's takeaways."],
              ["lap-coach", "Lap coach", "Your lap against a faster one, where the time goes by corner and phase, and Show me to walk through it."],
              ["training", "Training mode", "Chase your best or a board lap live in practice, test days and the Leaderboard Challenge."],
            ] as const
          ).map(([key, title, body]) => (
            <li key={key} className="bg-base p-6">
              <Link href={getAioPage(key).path} className="group block">
                <h3 className="font-display text-xl font-bold uppercase tracking-wide text-ink group-hover:text-cyan">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-muted">{body}</p>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm text-subtle">
          RaceRoom publishes no weather, so every RaceRoom lap counts as dry. A lap RaceRoom marks as cut is timed by
          Apex&apos;s own clock.
        </p>
      </section>

      <AioFaq items={PAGE_FAQ} heading="RaceRoom telemetry questions" className="border-t border-line" />

      <AioRelatedPages current="r3e-telemetry" />

      <AioTrialCta body="RaceRoom leaderboards, race review and coaching come with the overlays and the race engineer, for RaceRoom and Le Mans Ultimate. One subscription." />
    </>
  );
}
