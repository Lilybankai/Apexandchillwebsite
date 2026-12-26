import Link from "next/link";
import { Minus } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { Button } from "@/components/ui/Button";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTopicJsonLd } from "@/components/aio/AioTopicJsonLd";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { SpecSheet } from "@/components/aio/mocks/AppChrome";
import { PimaxVrPanel } from "@/components/aio/vr/PimaxVrPanel";
import { VrCockpitMock } from "@/components/aio/vr/VrScene";
import { VR_LABELS, VR_WIDGET_IDS, type VrWidgetId } from "@/components/aio/vr/vrData";
import { AIO_PRODUCT } from "@/lib/aio";
import { getAioPage } from "@/lib/aio-pages";
import { buildAioPageMetadata } from "@/lib/aio-seo";
import { PIMAX } from "@/lib/partners";

const { priceDisplay: PRICE, trialDays: TRIAL_DAYS } = AIO_PRODUCT;

export const metadata = buildAioPageMetadata("r3e-vr");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

/**
 * The VR tab in RaceRoom. The VR tab lists only the widgets the chosen sim
 * has (CHANGELOG 1.3.16-beta.6), so RaceRoom's headset widgets are the VR
 * tab's list (components/aio/vr/vrData.ts, from the app's placement.js) less
 * the three that need data RaceRoom doesn't publish or controls it doesn't
 * give apps: reference pace, weather and the MFD. Everything about placement,
 * SteamVR and the hands is the same as on the LMU VR page, which has the
 * working copy of the tab; this page links there rather than repeating it.
 *
 * Pimax, the league's main partner, leads the page as it does the LMU one.
 */
const NOT_IN_R3E: Partial<Record<VrWidgetId, string>> = {
  refpace: "Reference pace measures you against LMU's alien lap times, so it is Le Mans Ultimate only.",
  weather: "RaceRoom publishes no weather, so there is nothing for the panel to show.",
  mfd: "RaceRoom gives apps no way to change its pit menu. The RaceRoom Pit overlay reads it on screen instead.",
};

const R3E_VR_WIDGETS = VR_WIDGET_IDS.filter((id) => !(id in NOT_IN_R3E));

/** What each panel shows in RaceRoom, where it differs from LMU. */
const IN_R3E: Partial<Record<VrWidgetId, string>> = {
  speedo: "Gear, speed and revs.",
  delta: "Your lap against your best as you drive it.",
  pedals: "Throttle, brake and steering, with where ABS and traction control worked.",
  standings: "Class groups and gaps, with every driver's rating, projected change and reputation in ranked.",
  relative: "The cars around you on track, with rating and reputation beside each.",
  radar: "Cars alongside and behind, from every car's real position.",
  trackmap: "Every car where RaceRoom says it is, not where it's guessed to be.",
  tyres: "Live temperatures on track, because RaceRoom publishes them.",
  limits: "Cuts, and the time you still owe back, counting down: GIVE BACK 0.6s.",
  racecontrol: "Flags, the start and the last lap.",
  fuel: "Use per lap and laps left, with a note when fuel use is off.",
  damage: "What's hurt, read from the car.",
};

const FEATURES = [
  "RaceRoom overlays as panels inside a VR headset, through SteamVR",
  "Each panel fixed in the cockpit, not to your head",
  "Ranked rating, projected change and reputation in the headset standings and relative",
  "Radar and track map from every car's real position",
  "Placement by distance, height and side, 1 cm and 1° at a time, with opacity per panel",
  "Nothing injected into RaceRoom",
];

const SPEC = [
  ["Panels", "One per widget"],
  ["Fixed to", "The cockpit, not your head"],
  ["Widgets in RaceRoom", String(R3E_VR_WIDGETS.length)],
  ["Ranked columns", "Rating, R± and reputation"],
  ["Needs", "SteamVR, free on Steam"],
  ["Start RaceRoom", "Through SteamVR"],
  ["Pit menu in VR", "No: RaceRoom has no way to set it"],
  ["Injected into RaceRoom", "Nothing"],
  ["Official VR partner", `${PIMAX.name} ${PIMAX.product}`],
] as const;

const SETUP_STEPS = [
  {
    title: "Install SteamVR",
    body: "It is free on Steam. If it is missing, the line under the VR switch in Apex says so.",
  },
  {
    title: "Pick RaceRoom in Apex",
    body: "Choose RaceRoom on the sim chooser, or from the sim chip at the top of the app. The VR tab then lists the widgets RaceRoom has.",
  },
  {
    title: "Start RaceRoom through SteamVR",
    body: "RaceRoom can also run on the Oculus runtime. Started that way, no SteamVR panel can appear, so pick its SteamVR option when you launch it.",
  },
  {
    title: "Switch on VR and place the panels",
    body: "Turn on Show in VR headset, before or after the game. Add widgets from the list and place each one with the headset on.",
  },
] as const;

const PAGE_FAQ = [
  {
    q: "Can I use overlays in RaceRoom VR?",
    a: `Yes. Pick RaceRoom in Apex AIO and the VR tab puts its widgets on panels inside the headset: standings and relative with live rating and reputation, radar, track map, tyre temperatures, fuel, delta, track limits and more, ${R3E_VR_WIDGETS.length} in all. Each panel stays fixed in the cockpit where you put it. It needs SteamVR, with RaceRoom running through SteamVR.`,
  },
  {
    q: "Can I see my RaceRoom rating and reputation in VR?",
    a: "Yes. The standings and relative panels are the same widgets as on screen, so in ranked races they show every driver's rating and reputation, and the rating each would gain or lose if the race finished in the current order.",
  },
  {
    q: "Why don't my Apex panels show in RaceRoom VR?",
    a: "RaceRoom has to be running through SteamVR. If it starts on the Oculus runtime, which a Quest over Link or Virtual Desktop can do by default, SteamVR isn't drawing the picture and no panel can appear. Check the line under Show in VR headset in the VR tab too: \"Waiting for SteamVR\" means Apex is ready and SteamVR isn't running yet.",
  },
  {
    q: "Is there an MFD or pit menu panel for RaceRoom VR?",
    a: "No. RaceRoom gives apps no way to change its pit menu, so the MFD panel is Le Mans Ultimate only. On screen, the RaceRoom Pit overlay reads the pit plan, the window and the stop's progress.",
  },
  {
    q: "Does the VR overlay touch RaceRoom or its files?",
    a: "No. Apex reads RaceRoom's shared memory, which the game publishes by itself, and SteamVR draws the panels from outside the game. Nothing is installed into RaceRoom and no game file changes. With VR switched off in Apex, none of it runs.",
  },
  {
    q: `Does RaceRoom VR work with the ${PIMAX.name} ${PIMAX.product}?`,
    a: `The ${PIMAX.product} runs SteamVR games through Pimax Play, and SteamVR is what draws the panels, so run RaceRoom through SteamVR and switch on VR in Apex. ${PIMAX.name} is Apex & Chill's main partner, and code ${PIMAX.code} takes ${PIMAX.discount} off the ${PIMAX.product} at the ${PIMAX.name} store.`,
  },
  {
    q: "Does RaceRoom VR cost extra?",
    a: `No. VR, RaceRoom and Le Mans Ultimate are all in the one plan: ${TRIAL_DAYS} days free, then ${PRICE} a month.`,
  },
];

const LMU_VR = getAioPage("vr").path;

export default function RaceRoomVrOverlaysPage() {
  return (
    <>
      <AioTopicJsonLd page="r3e-vr" features={FEATURES} />

      <AioPageHero
        kicker="Apex AIO · RaceRoom · VR headset · SteamVR"
        title={
          <>
            RaceRoom VR Overlays <span className="text-gradient">in your headset</span>
          </>
        }
        lead={
          <>
            Your <strong className="text-ink">RaceRoom overlays</strong> inside the VR headset: standings and relative
            with every driver&apos;s <strong className="text-ink">ranked rating and reputation</strong>, a radar and
            track map from real car positions, tyre temperatures and the rest, each on its own panel, fixed in the
            cockpit where you put it. SteamVR draws them from outside the game, so nothing is installed into RaceRoom.
          </>
        }
        actions={
          <Button href="#pimax" variant="outline" size="lg">
            {PIMAX.name} {PIMAX.product} · code {PIMAX.code}
          </Button>
        }
        stats={[
          { value: String(R3E_VR_WIDGETS.length), label: "Widgets in the headset" },
          { value: "1 cm · 1°", label: "Each adjustment step" },
          { value: "0", label: "Installed into RaceRoom" },
        ]}
        points={["Rating and reputation in VR", "Real radar and track map", "Fixed in the cockpit, not your head"]}
        visualCaption="VR · Headset view · RaceRoom"
        visualMeta="Illustration"
        visual={<VrCockpitMock sim="r3e" />}
      />

      <PimaxVrPanel sim="r3e" />

      {/* 01 · How it works: prose and the spec */}
      <section id="vr" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading
              index="01"
              label="RaceRoom · VR headset"
              title="A RaceRoom VR HUD that stays where you put it"
            />
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
              <p>
                RaceRoom&apos;s own HUD is drawn by the game. Apex&apos;s panels are drawn by SteamVR, over the
                game&apos;s picture, so you can put the relative by your left mirror, the radar by the right one and
                the standings high on the windscreen, and each stays there while you look around.
              </p>
              <p>
                They are the{" "}
                <Link href={getAioPage("r3e-overlays").path} className="text-cyan hover:underline">
                  RaceRoom overlays
                </Link>{" "}
                you&apos;d see on screen, so the ranked columns come with them: every driver&apos;s rating and
                reputation, and what yours would do if the race finished now, without leaving the cockpit to check.
              </p>
              <p>
                The VR tab works the same way in both sims. How each control moves a panel, the working copy of the
                tab and why your hands go behind the panels are on the{" "}
                <Link href={LMU_VR} className="text-cyan hover:underline">
                  LMU VR overlays
                </Link>{" "}
                page.
              </p>
            </div>
          </div>
          <Reveal delay={120} className="lg:col-span-5 lg:pt-24">
            <SpecSheet title="RaceRoom VR · spec" rows={SPEC} />
          </Reveal>
        </div>
      </section>

      {/* 02 · The widgets in the headset */}
      <section id="widgets" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail">
          <SectionHeading
            index="02"
            label="In the headset · RaceRoom"
            title={`${R3E_VR_WIDGETS.length} RaceRoom widgets, each its own panel`}
            lead="With RaceRoom picked, the VR tab lists the widgets RaceRoom has. Switch one on and it gets a panel; set its size, distance, angle and opacity on its own."
          />
          <ul className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {R3E_VR_WIDGETS.map((id) => (
              <li key={id} className="bg-base p-5">
                <h3 className="font-display text-lg font-bold uppercase tracking-wide text-ink">{VR_LABELS[id]}</h3>
                {IN_R3E[id] && <p className="mt-1 text-sm text-muted">{IN_R3E[id]}</p>}
              </li>
            ))}
            {/* Fills the grid's last row: two cells at lg, one at sm. */}
            <li className="bg-base lg:col-span-2">
              <Link
                href={getAioPage("r3e-overlays").path}
                className="group flex h-full flex-col justify-center p-5 transition-colors hover:bg-surface/40"
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan">On screen too</span>
                <span className="mt-2 text-sm text-muted group-hover:text-ink">
                  Every panel is the same widget you&apos;d use over the game or in OBS. What each shows in RaceRoom is
                  on the RaceRoom overlays page →
                </span>
              </Link>
            </li>
          </ul>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <h3 className="font-mono text-[11px] font-normal uppercase tracking-[0.24em] text-cyan">
                Not in RaceRoom VR
              </h3>
              <p className="mt-3 text-sm text-muted">
                Three of the headset widgets need something RaceRoom doesn&apos;t give apps, so the VR tab leaves them
                out in RaceRoom.
              </p>
            </div>
            <ul className="border-t border-line lg:col-span-8">
              {Object.entries(NOT_IN_R3E).map(([id, why]) => (
                <li key={id} className="grid grid-cols-[1.5rem_1fr] gap-3 border-b border-line py-4">
                  <Minus size={16} aria-hidden className="mt-1 text-subtle" />
                  <div>
                    <p className="font-semibold text-ink">{VR_LABELS[id as VrWidgetId]}</p>
                    <p className="mt-0.5 text-sm text-muted">{why}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 03 · Set-up: a timeline */}
      <section id="setup" className="container-rail scroll-mt-aio py-20">
        <SectionHeading
          index="03"
          label="Before you start"
          title="Set up RaceRoom VR overlays in four steps"
          lead="Almost everything that stops the panels showing happens outside Apex, so here it is in order."
          align="center"
        />
        <ol className="relative grid gap-8 md:grid-cols-4 md:gap-6">
          <span aria-hidden className="absolute left-0 right-0 top-[11px] hidden h-px bg-line md:block" />
          {SETUP_STEPS.map((step, i) => (
            <li key={step.title} className="relative">
              <span className="relative inline-flex items-center gap-3 bg-base pr-3 font-mono text-xs tabular-nums text-cyan">
                <span aria-hidden className="h-[9px] w-[9px] border border-cyan bg-base" />
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-xl font-bold text-ink">{step.title}</h3>
              <p className="mt-2 text-sm text-muted">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="mx-auto mt-12 grid max-w-4xl gap-8 md:grid-cols-2">
          <div className="border-l border-line pl-5">
            <h3 className="font-mono text-[11px] font-normal uppercase tracking-[0.24em] text-cyan">Place them clear of the wheel</h3>
            <p className="mt-3 text-sm text-muted">
              SteamVR draws every panel in front of the game, your hands and the wheel included. Above the dash, by
              the mirrors or below the rim all work well; fade a panel that has to sit over the wheel.
            </p>
          </div>
          <div className="border-l-2 border-flag-amber/70 pl-5">
            <h3 className="font-mono text-[11px] font-normal uppercase tracking-[0.24em] text-flag-amber">
              Quest over Link or Virtual Desktop
            </h3>
            <p className="mt-3 text-sm text-muted">
              Both can start RaceRoom on the Oculus runtime. Run it through SteamVR instead, or the panels will not
              show, however Apex is set.
            </p>
          </div>
        </div>
      </section>

      <section className="container-rail border-t border-line py-16">
        <p className="max-w-3xl text-muted">
          Racing Le Mans Ultimate as well? The same VR tab puts its widgets in the headset there too, with the pit menu
          on your wheel buttons: see{" "}
          <Link href={LMU_VR} className="text-cyan hover:underline">
            LMU VR overlays
          </Link>
          . Everything Apex AIO does in RaceRoom is on the{" "}
          <Link href={getAioPage("raceroom").path} className="text-cyan hover:underline">
            RaceRoom app
          </Link>{" "}
          page.
        </p>
      </section>

      <AioFaq heading="RaceRoom VR questions" items={PAGE_FAQ} className="border-t border-line" />

      <AioRelatedPages current="r3e-vr" />

      <AioTrialCta body="RaceRoom VR panels come with the overlays, the race engineer, leaderboards and coaching, in both sims. One subscription, everything included." />
    </>
  );
}
