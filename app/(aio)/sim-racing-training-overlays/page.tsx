import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTopicJsonLd } from "@/components/aio/AioTopicJsonLd";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { SpecSheet } from "@/components/aio/mocks/AppChrome";
import { BrakeCueMock, CornerAnalysisMock, FocusCardMock, LapStripMock } from "@/components/aio/mocks/TrainingMocks";
import { getAioPage } from "@/lib/aio-pages";
import { buildAioPageMetadata } from "@/lib/aio-seo";

export const metadata = buildAioPageMetadata("training");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

const FEATURES = [
  "Training mode for practice sessions and test days in Le Mans Ultimate and RaceRoom",
  "Ghost HUD: the lap you're chasing drawn as a racing line on the road ahead",
  "Chase your own best lap or a leaderboard lap",
  "Brake Cue, Corner Analysis, Telemetry, Coach and Lap Strip training widgets",
  "Focus card for the live practice coach's corners",
  "Race overlays step aside while you train",
];

const TRAINING_SPEC = [
  ["Runs in", "Practice and test days"],
  ["Sims", "Le Mans Ultimate · RaceRoom"],
  ["Chases", "Your best, or a board lap"],
  ["Board laps", "Dry, with a driven line"],
  ["Race overlays", "Step aside while it runs"],
  ["Replays", "Switched off"],
] as const;

/** The chase picker's three choices, in the app's words. */
const CHASE = [
  {
    title: "Auto",
    body: "The quickest board lap with a line in your class. Sign in and it picks one for you.",
  },
  {
    title: "Your best",
    body: "Your fastest clean lap on this surface. Works signed out and offline.",
  },
  {
    title: "A lap you pick",
    body: "Pin any row from the leaderboard that was recorded with a driven line.",
  },
];

/** Each training widget, with what it shows. */
const WIDGETS: { name: string; body: string }[] = [
  {
    name: "Ghost HUD",
    body: "The lap you're chasing as a racing line on the road ahead, glowing white and cyan, and red where it braked. Its braking points are marked, its hardest turn-ins are pinned C1, C2 and on, and two arrows show the ghost and you, with the gap in seconds.",
  },
  {
    name: "Brake Cue",
    body: "A red BRAKE light about 0.7 s before the reference braked, never under 20 m out, with the metres left and a bar that drains.",
  },
  {
    name: "Corner Analysis",
    body: "The corner you just left: what it cost or gained, apex speed against the reference, the corner as speed against distance, one tip, and what's next.",
  },
  {
    name: "Telemetry",
    body: "Throttle, brake, speed and the gap, by distance, from 500 m behind the car to 400 m ahead, so you see the next braking zone before you reach it.",
  },
  {
    name: "Coach",
    body: "Your last 220 m of pedals against the reference's, speed and gear against theirs, and one line such as “−5 km/h · braking 12 m early”.",
  },
  {
    name: "Lap Strip",
    body: "Who you're chasing, each sector's delta and time, the lap gap, and a dot per corner coloured by time gained or lost.",
  },
  {
    name: "Focus",
    body: "The live practice coach's work list: the next corner on it lit up, the others as chips, and a row of the ones you've fixed.",
  },
];

const PAGE_FAQ = [
  {
    q: "What is Ghost HUD?",
    a: "Ghost HUD is Apex AIO's training overlay. It draws the lap you're chasing as a racing line on the road ahead of you: where that lap braked, where it turned in hardest, and an arrow for the ghost car and one for you, with the gap between you in seconds. You chase either your own best lap or a faster lap from your league's leaderboard.",
  },
  {
    q: "Can I chase a faster driver's lap, not just my own?",
    a: "Yes, if you're signed in. Auto picks the quickest board lap with a driven line in your class, or you can pin any leaderboard lap that was recorded with one. Board laps are dry laps, so on a damp or wet track, or offline, Training mode chases your own best instead.",
  },
  {
    q: "Does Training mode work in races?",
    a: "No, and on purpose. It runs in practice sessions and test days (and RaceRoom's Leaderboard Challenge). In a race or qualifying session the normal race overlays are back, and Training mode never shows in a replay.",
  },
  {
    q: "Which sims have Training mode?",
    a: "Le Mans Ultimate and RaceRoom. Switch it on from the Race / Training switch, and the race overlays step aside while the training ones show. The Reference Pace card on the training layer is Le Mans Ultimate only, because its alien times are LMU laps.",
  },
  {
    q: "Are the corner numbers the circuit's own turn names?",
    a: "No. Corners are numbered C1, C2 and on in the order the reference lap drives them, worked out from its line. They won't always match a circuit's official turn numbers, so the widgets never claim a name they can't know.",
  },
];

export default function TrainingOverlaysPage() {
  return (
    <>
      <AioTopicJsonLd page="training" features={FEATURES} />

      <AioPageHero
        kicker="Apex AIO · Training mode · Le Mans Ultimate · RaceRoom"
        title={
          <>
            Sim Racing <span className="text-gradient">Training Overlays</span>
          </>
        }
        lead={
          <>
            Training mode turns practice into a chase. Pick a faster lap, your own best or one from the leaderboard, and{" "}
            <strong className="text-ink">Ghost HUD</strong> draws it on the road ahead while the training widgets tell
            you, corner by corner, where you&apos;re losing time: a <strong className="text-ink">brake cue</strong>{" "}
            before each braking point, <strong className="text-ink">corner analysis</strong> as you leave each corner and
            a live gap the whole way round. For Le Mans Ultimate and RaceRoom.
          </>
        }
        stats={[
          { value: "7", label: "Training widgets" },
          { value: "0.7 s", label: "Brake cue lead" },
          { value: "2", label: "Sims" },
        ]}
        points={["Practice and test days", "Your best or a board lap", "Race overlays step aside"]}
        visual={
          <div className="space-y-3">
            <BrakeCueMock />
            <CornerAnalysisMock />
          </div>
        }
        visualCaption="Training layer · Brake Cue + Corner Analysis"
      />

      {/* 01 · What Training mode is: prose and spec */}
      <section id="training-mode" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading index="01" label="Training mode · How it works" title="Training mode: one set of overlays for practice" />
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
              <p>
                Apex AIO has two sets of overlays. In <strong className="text-ink">Race mode</strong> you get the race
                widgets: standings, relative, fuel and the rest. Flip the switch to{" "}
                <strong className="text-ink">Training mode</strong> and, in a practice session or test day, the race
                widgets step aside and the training ones take their place, with their own list and their own layout.
              </p>
              <p>
                Every training widget measures you against one reference lap, the one you choose to chase. It is the
                same lap all the way round, so the brake cue, the corner verdicts and the gap always agree.
              </p>
              <p>
                Training is the live half of Apex&apos;s coaching. The{" "}
                <Link href={getAioPage("practice").path} className="text-cyan hover:underline">
                  practice coach
                </Link>{" "}
                reviews the session when you come in, and the{" "}
                <Link href={getAioPage("lap-coach").path} className="text-cyan hover:underline">
                  lap coach
                </Link>{" "}
                takes a race or qualifying lap apart afterwards.
              </p>
            </div>
          </div>
          <Reveal delay={120} className="lg:col-span-5 lg:pt-24">
            <SpecSheet title="Training mode · spec" rows={TRAINING_SPEC} />
          </Reveal>
        </div>
      </section>

      {/* 02 · What to chase */}
      <section id="chase" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail">
          <SectionHeading
            index="02"
            label="Chase · The reference lap"
            title="Chase your best lap, or a faster driver's"
            lead="Pick what to chase on the Training tab. Laps from the leaderboard need you signed in; your own best always works."
          />
          <ol className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-3">
            {CHASE.map((c, i) => (
              <li key={c.title} className="bg-base p-6">
                <span className="font-mono text-[11px] tabular-nums tracking-[0.24em] text-cyan">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-2xl font-bold uppercase tracking-wide text-ink">{c.title}</h3>
                <p className="mt-2 text-sm text-muted">{c.body}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 max-w-3xl text-sm text-subtle">
            Board laps are dry laps recorded with a driven line. On a damp or wet track, or with no connection, Training
            mode chases your own best and tries the board again later.
          </p>
        </div>
      </section>

      {/* 03 · The widgets: the list, then two of them large */}
      <section id="widgets" className="container-rail scroll-mt-aio py-20">
        <SectionHeading
          index="03"
          label="Training widgets"
          title="Ghost HUD and the training widgets"
          lead="Switch on as many or as few as you like, and place them like any other overlay. A dark card, one big number each, red for time lost and green for time gained."
        />
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <dl className="border-t border-line lg:col-span-7">
            {WIDGETS.map((w) => (
              <div key={w.name} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[9rem_1fr] sm:gap-6">
                <dt className="font-display text-lg font-bold uppercase tracking-wide text-ink">{w.name}</dt>
                <dd className="text-sm text-muted">{w.body}</dd>
              </div>
            ))}
          </dl>
          <Reveal delay={100} className="space-y-4 lg:col-span-5">
            <LapStripMock />
            <FocusCardMock />
          </Reveal>
        </div>
        <p className="mt-8 text-sm text-subtle">
          In Le Mans Ultimate, the Reference Pace card can go on the training layer too: your best lap against the class
          benchmark, Alien to Offline, with times by Ohne Speed.
        </p>
      </section>

      <AioFaq items={PAGE_FAQ} heading="Training mode questions" className="border-t border-line" />

      <AioRelatedPages current="training" />

      <AioTrialCta body="Training mode, the practice coach and the lap coach come with the overlays and the race engineer, in Le Mans Ultimate and RaceRoom. One subscription." />
    </>
  );
}
