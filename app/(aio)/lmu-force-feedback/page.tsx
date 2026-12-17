import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTopicJsonLd } from "@/components/aio/AioTopicJsonLd";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { SpecSheet } from "@/components/aio/mocks/AppChrome";
import { WheelTabMock } from "@/components/aio/mocks/WheelMock";
import { getAioPage } from "@/lib/aio-pages";
import { buildAioPageMetadata } from "@/lib/aio-seo";

export const metadata = buildAioPageMetadata("force-feedback");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

const FEATURES = [
  "Le Mans Ultimate force feedback built from live telemetry by MyFFB, bundled with Apex",
  "Per-car auto strength, wobble guard and learned understeer and oversteer points",
  "Real-car effects: understeer drop-off, oversteer cue, lock-ups, wheelspin, surface and impacts",
  "Steering rotation per car class",
  "Named force feedback profiles that load when LMU starts",
  "A check of LMU's controller settings, and an output limit for safety",
  "Early alpha",
];

const SPEC = [
  ["Sim", "Le Mans Ultimate"],
  ["Engine", "MyFFB, inside the installer"],
  ["Rate", "About 1,000 updates a second"],
  ["Wheelbases", "DirectInput force feedback"],
  ["Needs", "vJoy (free)"],
  ["Tried on", "A MOZA R9 so far"],
  ["Status", "Early alpha"],
] as const;

const STEPS = [
  { title: "Pick your wheel", body: "Only devices with force feedback are listed." },
  { title: "Install vJoy", body: "A free virtual joystick. LMU steers with vJoy, and Apex drives your real wheel." },
  { title: "Bind steering to vJoy in LMU", body: "Steering on the vJoy X axis, and LMU's own force feedback off for your real wheel, so the two don't fight." },
  { title: "Calibrate", body: "Hands off: a short push teaches Apex which way your wheel turns. No force is sent until this is done." },
  { title: "Set wheel rotation", body: "Your wheel's rotation. The car's lock then follows its class." },
];

const GROUPS: { name: string; body: string }[] = [
  {
    name: "Feel",
    body: "FFB gain, dynamic damping, minimum damper, damper gain, kerbs, road, tyre slips, ABS and audio-based FFB.",
  },
  {
    name: "Real-car feel",
    body: "Oversteer cue, understeer drop-off, lock-ups, wheelspin, surface texture and impacts.",
  },
  {
    name: "Advanced",
    body: "Torque reference, extra smoothing, centre boost, signal prediction, a spike limiter, high-speed stability, low-speed damping, parking force, bump stop and the output limit.",
  },
  {
    name: "Auto",
    body: "Auto strength learned from each car's real steering torque above 70 km/h, a wobble guard that adds damping when the wheel starts to shake, and understeer and oversteer points learned per car.",
  },
];

const PAGE_FAQ = [
  {
    q: "What is the Apex AIO Wheel tab?",
    a: "It's force feedback for Le Mans Ultimate made by Apex instead of the game. MyFFB, which comes inside the Apex installer, reads LMU's live telemetry and drives your wheelbase directly at about a thousand updates a second, with sliders for the feel, real-car effects and auto-tuning that learns each car. It is an early alpha.",
  },
  {
    q: "Is it safe to use an alpha force feedback app?",
    a: "Treat it with care. Switch it on with the car stationary and your hands off the wheel, turn your wheelbase's maximum strength down in its own software for your first runs, and keep the output limit low: it starts at 30% and only goes up when you raise it. No force is sent until you've calibrated. Switching force feedback off, or closing Apex, drops the force to zero straight away. If the wheel ever moves on its own, switch it off and send a Report a problem from the app.",
  },
  {
    q: "Which wheelbases does the Wheel tab work with?",
    a: "It drives wheelbases through standard DirectInput force feedback rather than one maker's own software, and lists any device with force feedback. So far it has only been tried on a MOZA R9. Expect it to change from version to version, and tell us how it goes on yours.",
  },
  {
    q: "Why do I need vJoy?",
    a: "So the game and your wheelbase aren't both trying to drive the wheel. Le Mans Ultimate steers with vJoy, a free virtual joystick, and Apex sends the force to your real wheel. The Wheel tab reads LMU's controller settings (it never changes them) and warns you if steering isn't on vJoy, if LMU's own force feedback is still on for your wheel, or if LMU remembers several old vJoy devices.",
  },
  {
    q: "Can I keep different force feedback settings for different cars?",
    a: "Auto strength and the understeer and oversteer points are learned per car by themselves, and steering lock follows the car's class. For everything else, save named profiles. Tag one to Le Mans Ultimate and it goes on the wheel when LMU starts, with a notice in game. The profile in use keeps every change as you make it.",
  },
  {
    q: "Will it get in the way of my other sims or my wheel's own software?",
    a: "No. Apex only holds your wheel while Le Mans Ultimate is running. Close LMU and it lets go, so other sims use their own force feedback and your wheel's software can change its settings, with no switch to flip. Start LMU again and Apex picks the wheel back up within about a second.",
  },
];

export default function LmuForceFeedbackPage() {
  return (
    <>
      <AioTopicJsonLd page="force-feedback" features={FEATURES} />

      <AioPageHero
        kicker="Apex AIO · Wheel tab · Le Mans Ultimate · Early alpha"
        title={
          <>
            LMU Force Feedback <span className="text-gradient">from the Wheel Tab</span>
          </>
        }
        lead={
          <>
            Le Mans Ultimate force feedback built by Apex from the car&apos;s live telemetry. The Wheel tab runs{" "}
            <strong className="text-ink">MyFFB</strong>, bundled in the installer, to drive your wheelbase directly, with
            sliders for the feel, <strong className="text-ink">real-car effects</strong> such as understeer drop-off and
            an oversteer cue, and <strong className="text-ink">auto-tuning</strong> that learns each car. It is an early
            alpha: read the safety notes before you switch it on.
          </>
        }
        stats={[
          { value: "~1 kHz", label: "Force updates" },
          { value: "30%", label: "Starting output limit" },
          { value: "Alpha", label: "Status" },
        ]}
        points={["Le Mans Ultimate only", "Per-car auto strength", "Profiles that load with LMU"]}
        visual={<WheelTabMock />}
        frame={false}
      />

      {/* The alpha warning, before anything else */}
      <section aria-label="Early alpha" className="container-rail pt-14">
        <div className="flex gap-4 border border-flag-amber/40 bg-flag-amber/[0.07] p-5 sm:p-6">
          <AlertTriangle size={20} aria-hidden className="mt-0.5 shrink-0 text-flag-amber" />
          <div className="space-y-2 text-sm text-muted">
            <p className="font-display text-lg font-bold uppercase tracking-wide text-flag-amber">Early alpha: expect issues</p>
            <p>
              This drives your wheelbase directly, and it is very early. Forces can drop out, feel wrong or change between
              versions. Switch it on with the car stationary and your hands off the wheel. Turn your base&apos;s maximum
              strength down in its own software for your first runs, keep the output limit low, and keep the switch
              within reach: off, or closing Apex, drops the force to zero at once.
            </p>
          </div>
        </div>
      </section>

      {/* 01 · How it works: prose and spec */}
      <section id="how-it-works" className="container-rail scroll-mt-36 py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading index="01" label="Wheel tab · How it works" title="Le Mans Ultimate FFB, made from telemetry" />
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
              <p>
                Normally the game makes the force feedback. With the Wheel tab on, LMU steers through vJoy, and MyFFB
                reads the car&apos;s telemetry and sends the force to your wheelbase itself: the steering weight from the
                game&apos;s own signal, then the effects on top.
              </p>
              <p>
                LMU doesn&apos;t publish tyre load, so the wheel learns where the front tyres let go from the suspension
                forces instead, and goes lighter as they start to slide. LMU&apos;s spike limiter trims one-frame spikes
                in the steering force rather than smoothing everything.
              </p>
              <p>
                MyFFB runs as its own process beside Apex. If it ever stops, Apex restarts it, and when Apex closes it is
                closed too. Lights and shakers for the rest of the rig are on the{" "}
                <Link href={getAioPage("peripherals").path} className="text-cyan hover:underline">
                  Peripherals tab
                </Link>
                .
              </p>
            </div>
          </div>
          <Reveal delay={120} className="lg:col-span-5 lg:pt-24">
            <SpecSheet title="Wheel tab · spec" rows={SPEC} />
          </Reveal>
        </div>
      </section>

      {/* 02 · Set-up */}
      <section id="setup" className="scroll-mt-36 border-y border-line bg-surface/30 py-20">
        <div className="container-rail">
          <SectionHeading
            index="02"
            label="Set-up · Five steps"
            title="How to set up force feedback in LMU with Apex"
            lead="A checklist at the top of the Wheel tab walks you through it and ticks each step off."
          />
          <ol className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-5">
            {STEPS.map((s, i) => (
              <li key={s.title} className="bg-base p-5">
                <span className="font-mono text-[11px] tabular-nums tracking-[0.24em] text-cyan">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-lg font-bold uppercase tracking-wide text-ink">{s.title}</h3>
                <p className="mt-2 text-sm text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 03 · The settings */}
      <section id="settings" className="container-rail scroll-mt-36 py-20">
        <SectionHeading
          index="03"
          label="Settings · Every slider explained"
          title="LMU FFB settings, in four groups"
          lead="Every slider has a one-line description of what it does under it. The car's steering lock follows its class (GT3 and GTE, or Hypercar and LMP), shown at the top of the tab as, say, “Car lock 400° (GT3, auto per class)”."
        />
        <dl className="border-t border-line">
          {GROUPS.map((g) => (
            <div key={g.name} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
              <dt className="font-display text-lg font-bold uppercase tracking-wide text-ink">{g.name}</dt>
              <dd className="text-sm text-muted">{g.body}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-3xl text-sm text-subtle">
          Profiles: save up to 24 named sets of settings. One tagged to Le Mans Ultimate goes on the wheel when LMU
          starts, and every change you make is kept in the profile in use. Your calibration and wheel choice are never part
          of a profile.
        </p>
      </section>

      <AioFaq items={PAGE_FAQ} heading="LMU force feedback questions" className="border-t border-line" />

      <AioRelatedPages current="force-feedback" />

      <AioTrialCta body="The Wheel tab comes with the overlays, the race engineer, setups, coaching and the Peripherals tab. One subscription for everything." />
    </>
  );
}
