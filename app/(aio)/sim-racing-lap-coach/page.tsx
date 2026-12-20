import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTopicJsonLd } from "@/components/aio/AioTopicJsonLd";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { FairChipsBoardMock, ReviewCoachMock, ShowMeBar } from "@/components/aio/mocks/LapCoachMocks";
import { getAioPage } from "@/lib/aio-pages";
import { buildAioPageMetadata } from "@/lib/aio-seo";

export const metadata = buildAioPageMetadata("lap-coach");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

const FEATURES = [
  "Review's Coach: your race or qualifying lap against a faster one, explained",
  "Where the time goes: the worst corners, the phase and a tip for each",
  "Corner by corner: braking, turn-in, mid-corner, exit and exit run, with the tow and the car set apart",
  "Show me: step through each corner on the map and charts",
  "Fair-comparison chips on the leaderboards, and a fair pick to chase",
  "Le Mans Ultimate and RaceRoom",
];

const PHASES = [
  { name: "Braking", body: "Where you started braking and how hard, against them." },
  { name: "Turn-in", body: "How the car went into the corner." },
  { name: "Mid-corner", body: "The speed you carried to the apex." },
  { name: "Exit", body: "How early and how cleanly you got back on the power." },
  { name: "Exit run", body: "What the exit cost you down the next straight." },
];

/** Every fair-comparison rule, in the app's words, with how seriously it counts. */
const RULES: { chip: string; sev: "drop" | "warn" | "info"; body: string }[] = [
  { chip: "different class", sev: "drop", body: "Set in another class. Never picked." },
  { chip: "wet track, yours dry", sev: "drop", body: "Dry, damp and wet laps are never mixed." },
  { chip: "not a clean lap", sev: "drop", body: "A lap that broke the clean rule." },
  { chip: "track 12 °C cooler", sev: "drop", body: "More than 10 °C apart. From 5 °C it's a warning." },
  { chip: "≈0.4 s of the gap is fuel", sev: "warn", body: "An estimate of what the fuel difference is worth, where it's a real part of the gap." },
  { chip: "different car (BoP)", sev: "warn", body: "Same class, another car, where the two can be told apart." },
  { chip: "on soft tyres", sev: "warn", body: "Another compound from yours." },
  { chip: "air 6 °C hotter", sev: "warn", body: "More than 5 °C apart." },
  { chip: "likely low fuel, fresh tyres", sev: "info", body: "A qualifying lap with no fuel recorded." },
  { chip: "low energy start (32%)", sev: "info", body: "Started under half its virtual energy, well under yours. LMU only." },
];

const SEV_CLASS = {
  drop: "border-flag-red/50 bg-flag-red/10 text-flag-red",
  warn: "border-flag-amber/50 bg-flag-amber/10 text-flag-amber",
  info: "border-line bg-surface/60 text-muted",
} as const;

const PAGE_FAQ = [
  {
    q: "How do I compare my lap with a faster driver's in sim racing?",
    a: "In Apex AIO, open the session in Review, pick a lap and choose what to compare it with: another lap of yours, or a lap from your league's leaderboard if you're signed in. Review draws both laps against distance, and the Coach tab says where the gap comes from, corner by corner. It works for Le Mans Ultimate and RaceRoom.",
  },
  {
    q: "What does Show me do?",
    a: "It walks you through the comparison one corner at a time. Each step zooms the map and the charts to that corner and marks where you braked and where they braked, with a line saying what to change. Use the arrows, or the ← and → keys, to move between steps. Show me is in Review's Coach tab and in the Practice tab's lap deep dive.",
  },
  {
    q: "What are the fair-comparison chips on the leaderboard?",
    a: "Small labels under a leaderboard lap that say why it might not be a fair lap to chase: a different class or car, a different track condition, a lap that wasn't clean, a hotter or cooler track, other tyres, or a fuel difference worth part of the gap. Red ones are never picked automatically, amber ones are worth knowing, grey ones are background. The lap marked fair pick is the fairest quicker lap for you to chase.",
  },
  {
    q: "How accurate is the fuel estimate on the chips?",
    a: "It's a rule of thumb, which is why it's written with ≈. It only shows when the fuel difference would be a real part of the gap. Treat it as a reason to look twice, not as a correction to the lap time.",
  },
  {
    q: "Why does a session have no Coach tab?",
    a: "Review's Coach is for race and qualifying sessions. Practice sessions and test days have the Practice tab instead, which goes further: accuracy corner by corner, your habits and the AI coach's takeaways.",
  },
];

export default function LapCoachPage() {
  return (
    <>
      <AioTopicJsonLd page="lap-coach" features={FEATURES} />

      <AioPageHero
        kicker="Apex AIO · Review · Coach · Le Mans Ultimate · RaceRoom"
        title={
          <>
            Sim Racing <span className="text-gradient">Lap Coach</span>
          </>
        }
        lead={
          <>
            Compare your lap with a faster one and Review&apos;s <strong className="text-ink">Coach</strong> tells you
            where the gap comes from: the corners, the part of each corner, and what to change.{" "}
            <strong className="text-ink">Show me</strong> walks you through it on the map and the charts, and{" "}
            <strong className="text-ink">fair-comparison chips</strong> on the leaderboard warn you off laps set on less
            fuel, a cooler track or in another car before you chase them.
          </>
        }
        stats={[
          { value: "5", label: "Phases per corner" },
          { value: "10", label: "Fairness checks" },
          { value: "2", label: "Sims" },
        ]}
        points={["Race and qualifying laps", "Against your laps or the board", "The tow and the car set apart"]}
        visual={<ReviewCoachMock />}
        frame={false}
      />

      {/* 01 · Review's Coach */}
      <section id="coach" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading index="01" label="Review · Coach" title="Lap comparison that tells you what to change" />
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
              <p>
                <Link href={getAioPage("telemetry").path} className="text-cyan hover:underline">
                  Lap comparison
                </Link>{" "}
                draws two laps against distance so you can see the difference. The Coach tab reads that difference for
                you. It leads with one line on where the time went, up to three takeaways, then{" "}
                <strong className="text-ink">Where the time goes</strong>: the corners costing most, each with its loss,
                the phase it went in and a tip.
              </p>
              <p>
                <strong className="text-ink">Corner by corner</strong> splits every corner&apos;s loss into five phases.
                Time you lost to a tow, or to the other car simply being quicker down the road, is greyed out as{" "}
                <span className="font-mono text-ink">tow/car, not you</span>, so you only chase what is yours to fix.
              </p>
            </div>
          </div>
          <dl className="border-t border-line lg:col-span-6 lg:pt-0">
            {PHASES.map((p) => (
              <div key={p.name} className="grid grid-cols-[8rem_1fr] gap-4 border-b border-line py-3">
                <dt className="font-mono text-[11px] uppercase tracking-[0.2em] text-cyan">{p.name}</dt>
                <dd className="text-sm text-muted">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 02 · Show me */}
      <section id="show-me" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail">
          <SectionHeading
            index="02"
            label="Show me"
            title="Show me: each corner, step by step"
            lead="Press Show me and the comparison becomes a short walk-through. Each step zooms the circuit map and the charts to one corner, marks where you braked and where they braked, and says what to change. Previous and next, or the arrow keys, move between steps."
          />
          <Reveal>
            <ShowMeBar />
          </Reveal>
          <p className="mt-6 text-sm text-subtle">
            Show me is in Review&apos;s Coach tab for race and qualifying laps, and in the{" "}
            <Link href={getAioPage("practice").path} className="text-cyan hover:underline">
              Practice tab
            </Link>
            &apos;s lap deep dive.
          </p>
        </div>
      </section>

      {/* 03 · Fair-comparison chips */}
      <section id="fair-comparison" className="container-rail scroll-mt-aio py-20">
        <SectionHeading
          index="03"
          label="Leaderboards · Fair comparison"
          title="Fair-comparison chips: which board laps are worth chasing"
          lead="A board lap 1.2 s quicker than yours might be a qualifying lap on ten litres, on a cooler track, in another car. The chips under each lap say so, and the fair pick marks the fairest quicker lap for you to chase."
        />
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <ul className="border-t border-line lg:col-span-7">
            {RULES.map((r) => (
              <li key={r.chip} className="grid gap-2 border-b border-line py-3 sm:grid-cols-[15rem_1fr] sm:gap-4">
                <span>
                  <span className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[11px] ${SEV_CLASS[r.sev]}`}>
                    {r.chip}
                  </span>
                </span>
                <span className="text-sm text-muted">{r.body}</span>
              </li>
            ))}
          </ul>
          <Reveal delay={100} className="lg:col-span-5">
            <FairChipsBoardMock />
            <p className="mt-4 text-sm text-subtle">
              The fair pick is quicker than you, has no red chip and has a trace to compare against. Among those it
              prefers the mildest chips, then a lap 0.5 to 1.5% quicker than yours: close enough to learn from.
            </p>
          </Reveal>
        </div>
        <p className="mt-8 max-w-3xl text-sm text-subtle">
          The chips are on the leaderboard in Review and in the Practice tab&apos;s choice of lap to measure against,
          where the fair pick is the suggested one. They need you signed in. Wet sessions get chips but no pick, because
          board laps with traces are dry.
        </p>
      </section>

      <AioFaq items={PAGE_FAQ} heading="Lap coach questions" className="border-t border-line" />

      <AioRelatedPages current="lap-coach" />

      <AioTrialCta body="The lap coach, the practice coach and Training mode come with the overlays, the race engineer and the leaderboards, for Le Mans Ultimate and RaceRoom. One subscription." />
    </>
  );
}
