import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTopicJsonLd } from "@/components/aio/AioTopicJsonLd";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { RadioLog, type RadioLine } from "@/components/aio/mocks/AppChrome";
import { PracticeTabMock } from "@/components/aio/mocks/PracticeMocks";
import { getAioPage } from "@/lib/aio-pages";
import { buildAioPageMetadata } from "@/lib/aio-seo";

export const metadata = buildAioPageMetadata("practice");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

const FEATURES = [
  "Practice tab: every practice session and test day, reviewed",
  "Accuracy score, 0 to 100, from braking, throttle, line and speed in every corner",
  "Theoretical best from your best corners, consistency and the gap to the fastest fair board lap",
  "AI Coach: three takeaways, worded from what the app measured",
  "Your driving: habits across sessions at one track in one class",
  "Live practice coach on the radio: up to three corners, a cue before each, a debrief on the in-lap",
];

const KPIS: { term: string; body: string }[] = [
  { term: "Best lap", body: "Your quickest valid lap of the session." },
  { term: "Theoretical best", body: "Your best corners from across the session, joined into one lap." },
  {
    term: "Accuracy",
    body: "A score out of 100: Great from 85, Good from 70, Fair from 55, then Work on it. With the change since your last session.",
  },
  { term: "Consistency", body: "The spread of your valid laps, in seconds either side." },
  { term: "Gap to leaderboard", body: "To the fastest fair lap on your league's board, when you're signed in." },
];

const HABITS = [
  "Coasting: time spent on neither pedal",
  "Pedal overlap: throttle and brake together",
  "Trail braking, and where you do and don't",
  "How often traction control and ABS step in",
  "Laps it takes to get within 1% of your best",
  "How many laps you spoil",
];

const RADIO: RadioLine[] = [
  { who: "eng", text: "Corner five, brake ten metres later.", tag: "Cue" },
  { who: "eng", text: "Better through seven, three tenths back. Three still: carry ten kph more mid-corner.", tag: "Lap" },
  { who: "you", text: "What should I work on?" },
  { who: "eng", text: "Five, brake later. Nine, earlier on the power. Three, more speed mid-corner.", tag: "Answer" },
  { who: "eng", text: "That's the run. Seven's sorted, four tenths found. Five is still the big one.", tag: "Debrief" },
];

const PAGE_FAQ = [
  {
    q: "Is there an AI driving coach for Le Mans Ultimate and RaceRoom?",
    a: "Apex AIO's Practice tab has one. After a practice session or test day it gives you three takeaways about where your time went and what to change. The app works out every number itself, corner by corner; the AI only decides what matters most and puts it into words, and it is checked so it never adds a number of its own. You see the app's own wording straight away, and the AI's replaces it when it arrives.",
  },
  {
    q: "How is the practice accuracy score worked out?",
    a: "Each corner of each lap is compared with the same corner on the lap you're measured against, in four parts: braking, throttle, line and speed. Corners count by how long you spend in them, so a long hairpin weighs more than a kink, and a part that can't be measured is left out rather than counted as zero. The total is out of 100: Great from 85, Good from 70, Fair from 55, and Work on it below that.",
  },
  {
    q: "Does the live practice coach talk during races?",
    a: "No. It runs in practice sessions and test days (and RaceRoom's Leaderboard Challenge) only, through the race engineer's voice, so the engineer needs to be running. It never cues on an out-lap and skips a cue rather than say it late. Switch it off, or choose how many corners it works on (one to three), under Engineer → Live practice coach.",
  },
  {
    q: "What does \"Your driving\" look at?",
    a: "Your sessions at one track in one class, side by side: pace and accuracy session by session, the corners where your braking point wanders by more than 12 m, and three to five sentences about your habits. A habit has to show on at least 60% of at least five laps to be mentioned, and only valid, dry laps within 107% of that session's best count.",
  },
  {
    q: "Is the AI coach included in the subscription?",
    a: "Yes. It's part of the membership, with no separate charge. Answers are kept on your PC once written, so opening the same session again is instant and works offline.",
  },
];

export default function PracticeCoachPage() {
  return (
    <>
      <AioTopicJsonLd page="practice" features={FEATURES} />

      <AioPageHero
        kicker="Apex AIO · Practice tab · Le Mans Ultimate · RaceRoom"
        title={
          <>
            AI Practice Coach <span className="text-gradient">for Sim Racing</span>
          </>
        }
        lead={
          <>
            Come in from a practice run and the Practice tab has already done the work: an{" "}
            <strong className="text-ink">accuracy score</strong> built corner by corner from your braking, throttle, line
            and speed, your <strong className="text-ink">theoretical best</strong>, the{" "}
            <strong className="text-ink">AI coach&apos;s three takeaways</strong> and the habits that follow you from
            session to session. Out on track, the <strong className="text-ink">live practice coach</strong> talks you
            into the corners costing you most. For Le Mans Ultimate and RaceRoom.
          </>
        }
        stats={[
          { value: "0–100", label: "Accuracy score" },
          { value: "3", label: "Takeaways a session" },
          { value: "1–3", label: "Corners on the radio" },
        ]}
        points={["Practice and test days", "Against your best or a board lap", "Coach on the radio"]}
        visual={<PracticeTabMock />}
        frame={false}
      />

      {/* 01 · The Practice tab: the five cards */}
      <section id="practice-tab" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              index="01"
              label="Practice tab · The session"
              title="Sim racing practice review, corner by corner"
              lead="Pick a practice session or test day and what to measure it against: your own best, or a lap from the leaderboard. Five cards sum it up."
            />
          </div>
          <dl className="border-t border-line lg:col-span-7">
            {KPIS.map((k) => (
              <div key={k.term} className="border-b border-line py-4">
                <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan">{k.term}</dt>
                <dd className="mt-1.5 text-sm text-muted">{k.body}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-10 max-w-3xl text-muted">
          Under the cards: where the time is lost, your lap times, a corner-by-corner heatmap of the four parts, and a
          deep dive into any lap with{" "}
          <Link href={getAioPage("lap-coach").path} className="text-cyan hover:underline">
            Show me
          </Link>{" "}
          to step through its worst corners on the map and the charts.
        </p>
      </section>

      {/* 02 · The AI coach */}
      <section id="ai-coach" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading index="02" label="AI Coach" title="An AI driving coach that doesn't make things up" />
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
              <p>
                The numbers come from your laps, measured on your PC: the corners, the braking points, the apex speeds,
                the time each one cost. The AI coach is handed those facts and does one job: decide which three matter
                most and say them plainly.
              </p>
              <p>
                It is checked so it never puts in a number the app didn&apos;t measure. The app&apos;s own wording shows
                the moment you open a session, and the AI&apos;s takeaways replace it when they arrive, marked{" "}
                <strong className="text-ink">Powered by Apex AI</strong>. Once written, they&apos;re kept on your PC.
              </p>
            </div>
          </div>
          <div className="lg:col-span-6">
            <h3 className="font-display text-2xl font-bold uppercase tracking-wide text-ink">Your driving: habits across sessions</h3>
            <p className="mt-3 text-muted">
              One track, one class, every session side by side: your pace and accuracy over time, the corners where your
              braking point wanders, and three to five plain sentences such as &ldquo;Brakes early into C7 on 22 of 30
              laps&rdquo;. It looks at:
            </p>
            <ul className="mt-4 space-y-2">
              {HABITS.map((h) => (
                <li key={h} className="flex gap-3 text-sm text-ink">
                  <span aria-hidden className="mt-2 h-px w-4 shrink-0 bg-cyan/70" />
                  {h}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 03 · The live coach on the radio */}
      <section id="live-coach" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading
              index="03"
              label="Live practice coach · Radio"
              title="A live practice coach in your ear"
            />
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
              <p>
                After two laps the coach knows which corners are costing you most and keeps a list of up to three. On the
                straight before each one you get one short cue, timed to finish before the braking point. If it would be
                late, it isn&apos;t said. A corner you got right last lap gets a rest.
              </p>
              <p>
                After each lap you hear what changed. On your in-lap you get a debrief of the run: what you improved, by
                how much, and what&apos;s left. Hold push-to-talk and ask &ldquo;how am I doing?&rdquo;, &ldquo;debrief
                me&rdquo; or &ldquo;what should I work on?&rdquo; at any time.
              </p>
              <p className="text-[1rem]">
                It speaks through the{" "}
                <Link href={getAioPage("race-engineer").path} className="text-cyan hover:underline">
                  race engineer
                </Link>
                . With{" "}
                <Link href={getAioPage("training").path} className="text-cyan hover:underline">
                  Training mode
                </Link>{" "}
                on, the Focus card shows the same list on screen.
              </p>
            </div>
          </div>
          <Reveal delay={100} className="lg:col-span-6">
            <RadioLog title="Live practice coach" lines={RADIO} label="Example live practice coach radio" />
          </Reveal>
        </div>
      </section>

      <AioFaq items={PAGE_FAQ} heading="Practice coach questions" className="border-t border-line" />

      <AioRelatedPages current="practice" />

      <AioTrialCta body="The practice coach, Training mode and the lap coach are in the one subscription, with the overlays and the race engineer, in Le Mans Ultimate and RaceRoom." />
    </>
  );
}
