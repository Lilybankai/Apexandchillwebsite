import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTopicJsonLd } from "@/components/aio/AioTopicJsonLd";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { PeripheralsGalleryMock, RevLightEditorMock, ShakersMock } from "@/components/aio/mocks/PeripheralsMocks";
import { getAioPage } from "@/lib/aio-pages";
import { buildAioPageMetadata } from "@/lib/aio-seo";

export const metadata = buildAioPageMetadata("peripherals");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

const FEATURES = [
  "MOZA wheel rev lights driven from live telemetry, with Pit House closed",
  "Fanatec rim rev lights over the wheelbase (new)",
  "SimHub-compatible Arduino light bars, with SimHub closed",
  "Bass shaker effects from live telemetry on a sound output you choose",
  "Pedal haptics: ABS and lock-ups through the brake, traction control and wheelspin through the throttle",
  "Recognises MOZA, Fanatec, Asetek, Simucube, Simagic, Logitech, Thrustmaster and more by name",
  "Le Mans Ultimate and RaceRoom",
  "In beta: switch Apex to the beta channel in Settings to use it",
];

/** What the lights show, in the order they win when two want the bar at once. */
const LIGHT_LAYERS = [
  { name: "Blue flag", body: "The whole bar flashes, for a blue flag or a car you should let by." },
  { name: "Yellow", body: "A yellow in your sector." },
  { name: "Pit limiter", body: "A pattern while the limiter is on: a chase, solid or a flash." },
  { name: "Shift flash", body: "At the top of the revs, 98.5% by default." },
  { name: "Rev bar", body: "Each light comes on at a percentage of the car's maximum RPM, so one design fits every car." },
];

const FANATEC_RIMS = [
  ["Full-colour lights", "Formula V2, F1 Esports V2, Podium GT3 rims, DD GT X"],
  ["One-colour lights", "BMW M3 GT2, F1 IS, 918 RSR, BMW V2, RS, DD GT"],
  ["Colour stripe", "CSL P1 and P1 V2, WRC"],
  ["No lights", "Hubs and rims without LEDs are listed, then left alone"],
] as const;

const BRANDS = [
  ["MOZA", "Bases and rims named; rim lights driven"],
  ["Fanatec", "Bases, rims and pedals named; rim lights driven (new)"],
  ["Asetek SimSports", "Invicta, Forte and La Prima named; lights stay with RaceHub"],
  ["Simucube", "Named; not driven"],
  ["Simagic and others", "Named by their shared chip maker; not driven"],
  ["Logitech, Thrustmaster", "Named; not driven"],
  ["Leo Bodnar, Cube Controls", "Named; not driven"],
  ["Arduino, ESP32, Pico", "Light bars on SimHub firmware driven"],
] as const;

const PAGE_FAQ = [
  {
    q: "How do I get the Peripherals tab?",
    a: "It's in beta. In Apex AIO, open Settings, find Updates and switch to the beta channel. Apex updates to the latest beta, and the Peripherals tab appears in the side rail. Switch back to stable whenever you like: the tab goes away again and your light designs and shaker settings are kept for next time.",
  },
  {
    q: "Can I use MOZA rev lights without Pit House running?",
    a: "Yes. With Pit House closed the wheel's lights normally go dark, because nothing is sending them telemetry. Apex takes them over and runs them from the car: the rev bar, a shift flash, the pit limiter and flags. Apex only ever sets the lights, never the motor, force feedback or firmware, and when Apex closes the wheel gets its own light settings back. Need Pit House to change a setting? Open it and Apex lets go of the wheel straight away, then takes the lights back when you quit Pit House. Tested on a MOZA R12 with a KS wheel.",
  },
  {
    q: "Will Apex stop Pit House changing my force feedback settings?",
    a: "No. Windows lets only one app talk to the MOZA base at a time, so Apex steps aside as soon as Pit House opens. Change what you need in Pit House, quit it, and Apex picks the rev lights up again within a few seconds.",
  },
  {
    q: "Does Apex AIO drive Fanatec rev lights?",
    a: "Yes, and it's new. Apex recognises Fanatec bases by name, works out which rim is fitted, and drives that rim's rev lights from the car. Turn rev lights off in FanaLab and in the game first, so they don't fight Apex. It hasn't been tried on every rim yet, so tell us how it goes on yours.",
  },
  {
    q: "Is Apex AIO a SimHub alternative for rev lights and shakers?",
    a: "For some rigs. Apex drives light bars running SimHub's Arduino firmware, bass shakers and pedal shakers, with SimHub closed. SimHub supports far more hardware, plus dashboards, wind and motion, so if your rig is built around it, keep it. Only one program can talk to a light bar at a time, so close SimHub before Apex takes the bar.",
  },
  {
    q: "What do I need for bass shakers or pedal haptics?",
    a: "Shakers (tactile transducers) on the seat or the pedals, an amplifier, and a spare sound output for the amp, such as a USB sound card. You pick that output in the Peripherals tab, and Apex never plays effects on your Windows default output, so nothing comes out of your speakers or headset by mistake. One stereo amp can drive the brake on the left channel and the throttle on the right.",
  },
  {
    q: "Do the shaker effects work in RaceRoom?",
    a: "Most of them. Gear shifts, the engine, ABS, traction control, impacts and the rev limiter play in both sims. Kerbs, lock-ups and wheelspin need data RaceRoom doesn't publish, so those three stay quiet in RaceRoom and work in Le Mans Ultimate.",
  },
  {
    q: "Does Apex drive motorised pedals like the Simucube ActivePedal?",
    a: "No. Active and motorised pedals such as the Simucube ActivePedal, MOZA mBooster, Simagic haptic pedals and the Fanatec ClubSport V3's rumble are recognised and named, but their own software runs the motor. Keep those effects on: pedal shakers set up in Apex play alongside them.",
  },
];

export default function RevLightsPage() {
  return (
    <>
      <AioTopicJsonLd page="peripherals" features={FEATURES} />

      <AioPageHero
        kicker="Apex AIO · Peripherals tab · Beta · Le Mans Ultimate · RaceRoom"
        title={
          <>
            Sim Racing Rev Lights <span className="text-gradient">&amp; Haptics</span>
          </>
        }
        lead={
          <>
            The Peripherals tab runs the rest of your rig from the car&apos;s live telemetry:{" "}
            <strong className="text-ink">MOZA</strong> and <strong className="text-ink">Fanatec</strong> rev lights,{" "}
            <strong className="text-ink">SimHub-compatible light bars</strong>,{" "}
            <strong className="text-ink">bass shakers</strong> and <strong className="text-ink">pedal haptics</strong>.
            Pit House and SimHub can stay closed. It lists the sim hardware plugged into your PC by name and says what
            Apex can drive.{" "}
            <strong className="text-ink">The Peripherals tab is in beta:</strong> switch Apex to the beta channel in
            Settings to use it.
          </>
        }
        stats={[
          { value: "10", label: "Lights on a MOZA rim" },
          { value: "7", label: "Shaker effects" },
          { value: "6", label: "Pedal effects" },
        ]}
        points={["In beta: on the beta channel", "MOZA tested on an R12 + KS", "Never on your Windows default output"]}
        visual={<PeripheralsGalleryMock />}
        frame={false}
      />

      {/* 01 · Rev lights: what they show, then the editor */}
      <section id="rev-lights" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              index="01"
              label="Rev lights"
              title="MOZA rev lights without Pit House"
              lead="Close Pit House and Apex takes over the lights on your MOZA rim. It only ever sets the lights; it never touches the motor, force feedback, calibration or firmware. When Apex closes, the wheel gets its own light settings back, and the moment you open Pit House, Apex steps aside so Pit House can change your settings."
            />
            <ol className="border-t border-line">
              {LIGHT_LAYERS.map((l, i) => (
                <li key={l.name} className="grid grid-cols-[2.5rem_1fr] gap-3 border-b border-line py-3">
                  <span className="font-mono text-xs tabular-nums text-subtle">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="font-display text-[1rem] font-semibold uppercase tracking-wide text-ink">{l.name}</h3>
                    <p className="mt-0.5 text-sm text-muted">{l.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-subtle">
              Listed in the order they win. The chequered flag lights the bar too, and the bar goes dark the moment you
              change up, then lights again as the revs climb (switch that off to keep the old fade).
            </p>
          </div>
          <Reveal delay={100} className="lg:col-span-7">
            <RevLightEditorMock />
            <p className="mt-4 text-sm text-muted">
              Click a light to change its colour and the point it comes on, set the shift flash, and give each flag its own
              colour or switch it off. <strong className="text-ink">Show on the wheel</strong> plays revs, a shift, the
              limiter or a flag on the real rim so you can see a change before you drive. Tested on a MOZA R12 with a KS
              wheel; other MOZA bases and rims should behave the same.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 02 · Fanatec and SimHub bars */}
      <section id="fanatec-simhub" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading index="02" label="Fanatec · New" title="Fanatec rev lights, driven by Apex" />
            <p className="text-lg leading-relaxed text-muted">
              Apex recognises Fanatec wheelbases and pedals by model name, works out which rim is on the base, and drives
              that rim&apos;s lights through the base. Turn rev lights off in FanaLab and in the game so they don&apos;t
              fight Apex; when Apex closes it switches the lights off and hands them back.{" "}
              <strong className="text-ink">This is new and hasn&apos;t been tried on every rim yet.</strong>
            </p>
            <dl className="mt-6 border-t border-line">
              {FANATEC_RIMS.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[9.5rem_1fr] gap-4 border-b border-line py-3">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan">{label}</dt>
                  <dd className="text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-subtle">
              On CSL Elite, CSL DD and DD Pro, ClubSport DD, ClubSport V2 and V2.5, Podium DD1 and DD2 and CSR Elite bases.
            </p>
          </div>
          <div className="lg:col-span-6">
            <SectionHeading index="03" label="SimHub-compatible" title="SimHub-compatible light bars, with SimHub closed" />
            <div className="space-y-4 text-lg leading-relaxed text-muted">
              <p>
                Rev-light bars and strips running SimHub&apos;s Arduino firmware work with Apex. Boards named for SimHub
                connect by themselves. For any other Arduino-type board, close SimHub and press{" "}
                <strong className="text-ink">Find lights</strong>: Apex asks the board what it is and how many lights it
                has, and remembers it if it answers.
              </p>
              <p>
                Your light design stretches to any number of lights, so one design works on the wheel and on the bar. If a
                bar drops an update, Apex resends it, and only reports a problem when the bar has really stopped answering.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 03 · Shakers and pedals */}
      <section id="shakers" className="container-rail scroll-mt-aio py-20">
        <SectionHeading
          index="04"
          label="Bass shakers · Pedal haptics"
          title="Bass shakers and pedal haptics from live telemetry"
          lead="Seat shakers: a thump on each gear change, kerbs on the side of the seat they're on, an engine hum that rises with the revs, a pulse while ABS works, a judder when the fronts lock, a flutter for wheelspin and a knock for impacts. Pedal shakers: the brake pulses for ABS and judders on a lock-up; the throttle buzzes for traction control, flutters on wheelspin, taps on the limiter and once per gear change."
        />
        <Reveal>
          <ShakersMock />
        </Reveal>
        <div className="mt-8 grid gap-6 text-sm text-muted md:grid-cols-3">
          <p>
            <strong className="text-ink">Your amp, not your speakers.</strong> Pick the sound output your shaker amp is on.
            Apex never plays effects on the Windows default output, and if the amp&apos;s sound card is unplugged it says
            so and picks it up again when it&apos;s back.
          </p>
          <p>
            <strong className="text-ink">Every effect on its own.</strong> A switch, a strength and a Feel it button to try
            it in the garage, with live meters while you drive. Quiet in menus and replays, and in the pit lane unless you
            say otherwise.
          </p>
          <p>
            <strong className="text-ink">In RaceRoom,</strong> kerbs, lock-ups and wheelspin stay quiet, because RaceRoom
            doesn&apos;t publish the data they need. Everything else plays in both sims.
          </p>
        </div>
      </section>

      {/* 04 · Device recognition */}
      <section id="devices" className="scroll-mt-aio border-t border-line bg-surface/30 py-20">
        <div className="container-rail grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              index="05"
              label="Detected devices"
              title="Your rig, recognised by name"
              lead="The tab lists the sim hardware plugged into your PC, by model name where it knows it, and whether Apex can drive it yet. It only reads device names for this list, and never talks to a device it doesn't support."
            />
            <p className="text-sm text-subtle">
              Not supported yet? <strong className="text-ink">Copy list</strong> gives you the details to send us on
              Discord. Wheel screens are next. For force feedback in Le Mans Ultimate, see the{" "}
              <Link href={getAioPage("force-feedback").path} className="text-cyan hover:underline">
                Wheel tab
              </Link>
              .
            </p>
          </div>
          <dl className="border-t border-line lg:col-span-7">
            {BRANDS.map(([brand, what]) => (
              <div key={brand} className="grid grid-cols-[11rem_1fr] gap-4 border-b border-line py-3">
                <dt className="text-sm font-semibold text-ink">{brand}</dt>
                <dd className="text-sm text-muted">{what}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <AioFaq items={PAGE_FAQ} heading="Rev lights and haptics questions" className="border-t border-line" />

      <AioRelatedPages current="peripherals" />

      <AioTrialCta body="The Peripherals tab (in beta) comes with the overlays, the race engineer and the coaching, in Le Mans Ultimate and RaceRoom. One subscription, nothing extra for the rig." />
    </>
  );
}
