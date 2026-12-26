import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioFaq } from "@/components/aio/AioFaq";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { JsonLd } from "@/components/aio/JsonLd";
import { SectionHeading } from "@/components/aio/SectionHeading";
import { PimaxVrPanel } from "@/components/aio/vr/PimaxVrPanel";
import { VrCockpitMock } from "@/components/aio/vr/VrScene";
import { VrStudio } from "@/components/aio/vr/VrStudio";
import { VR_LABELS, VR_WIDGET_IDS } from "@/components/aio/vr/vrData";
import { Button } from "@/components/ui/Button";
import { AIO_PRODUCT } from "@/lib/aio";
import { PIMAX } from "@/lib/partners";
import type { AioFaqItem } from "@/lib/aio-faq";
import { buildAioBreadcrumbJsonLd, buildAioPageMetadata, buildAioWebPageJsonLd } from "@/lib/aio-seo";

const { priceDisplay: PRICE, trialDays: TRIAL_DAYS } = AIO_PRODUCT;

export const metadata = buildAioPageMetadata("vr");

/** The trial buttons read the live release, so the page refreshes with it. */
export const revalidate = 1800;

/**
 * VR headset support, out of beta in 1.3.20 (2026-12-07). Every fact here is
 * from the app: CHANGELOG.md's 1.3.20 entry, the in-app guide
 * (`electron/control-panel/vr-guide.js`), the VR tab's markup and
 * `electron/vr/placement.js`. LMU only: nothing here is about another sim.
 *
 * The questions are about racing in a headset, so they live here and nowhere
 * else: the Overlays page links across rather than answering them.
 *
 * Pimax, the league's main partner, leads the page: a button in the hero, its
 * own panel straight under it (components/aio/vr/PimaxVrPanel.tsx, where its
 * video goes), a row in the spec and two answers below. Its link, code and
 * discount come from lib/partners.ts. "Tested on" stays the headset the app
 * was actually tested on.
 */
const PAGE_FAQ: AioFaqItem[] = [
  {
    q: "Can I use overlays in Le Mans Ultimate VR?",
    page: "vr",
    a: "Yes. The VR tab in Apex AIO puts your widgets on panels inside the headset: the speedo, relative, standings, delta, radar, fuel, tyres, track map, pedals, weather, the MFD and more. Each one is its own panel, fixed in the cockpit where you put it. It needs SteamVR, with Le Mans Ultimate started through its SteamVR launch option.",
  },
  {
    q: "Which VR headsets work with the Apex AIO VR overlay?",
    page: "vr",
    a: `It should work with any headset that runs through SteamVR, because SteamVR is what draws the panels. So far it has been tested on a PSVR2. Apex & Chill's official VR partner is ${PIMAX.name}, whose ${PIMAX.product} runs SteamVR games through Pimax Play.`,
  },
  {
    q: `Does LMU VR work with the ${PIMAX.name} ${PIMAX.product}?`,
    page: "vr",
    a: `The ${PIMAX.product} runs SteamVR games through Pimax Play, and SteamVR is what draws the panels, so the set-up is the same as for any SteamVR headset: start LMU with its SteamVR launch option and switch on VR in Apex. ${PIMAX.name} is Apex & Chill's main partner, and code ${PIMAX.code} takes ${PIMAX.discount} off the ${PIMAX.product} at the ${PIMAX.name} store.`,
  },
  {
    q: "Does it work with a Meta Quest over Link or Virtual Desktop?",
    page: "vr",
    a: "Only if LMU runs through SteamVR. Quest Link and Virtual Desktop both use their own VR runtime by default, so LMU has to be launched with its SteamVR option or the panels will not show, however the settings in Apex are set.",
  },
  {
    q: "Does the VR overlay touch Le Mans Ultimate or its anti-cheat?",
    page: "vr",
    a: "No. The panels are drawn by SteamVR from outside the game, the same way fpsVR draws its panels. Nothing is injected into Le Mans Ultimate, so anti-cheat has nothing to see. With VR switched off in Apex, none of it runs.",
  },
  {
    q: "Why do my hands go behind the VR panels?",
    page: "vr",
    a: "SteamVR always draws panels on top of the game, including your hands and the wheel. Every SteamVR overlay works like this, fpsVR included, because only the game itself can put something behind your hands. Keep panels clear of where your hands go: above the dash, by the mirrors or down past the wheel rim. If one has to sit over the wheel, lower its opacity until your hands show through.",
  },
  {
    q: "Do the panels follow my head?",
    page: "vr",
    a: "No. Each panel stays fixed in the cockpit where you put it while you look around. Positions are measured from where your head was at the last recentre, and recentring in LMU moves the panels with the cockpit, so they stay where you put them.",
  },
  {
    q: "Can I use the LMU pit menu (MFD) in VR?",
    page: "vr",
    a: "Yes. Switch on the MFD panel and the pit-menu buttons you already use on your wheel (▲ ▼ + −) work in the headset exactly as they do on screen. Pressing one brings the MFD up, and it hides itself again after 3, 5, 10 or 20 seconds. You can also bind a button to Show / hide the MFD in the VR headset to bring it up just to read it.",
  },
  {
    q: "Why can't I see the panels in my headset?",
    page: "vr",
    a: "Check the line under Show in VR headset in the VR tab. \"Waiting for SteamVR\" means Apex is ready but SteamVR isn't running: start LMU in VR through its SteamVR launch option and the panels appear on their own. If SteamVR is missing, the line says so; it is free on Steam. Apex also has to be running, because the panels come from the app and go when it closes.",
  },
  {
    q: "Does VR cost extra?",
    page: "vr",
    a: `No. VR is in the one plan with everything else: ${TRIAL_DAYS} days free, then ${PRICE} a month.`,
  },
];

const VR_SPEC = [
  ["Panels", "One per widget"],
  ["Fixed to", "The cockpit, not your head"],
  ["Placed by", "Distance, height, side"],
  ["Steps", "1 cm · 1° · 5 % opacity"],
  ["Needs", "SteamVR, free on Steam"],
  ["Start LMU with", "Its SteamVR launch option"],
  ["Tested on", "PSVR2"],
  ["Official VR partner", `${PIMAX.name} ${PIMAX.product}`],
  ["Injected into LMU", "Nothing"],
] as const;

/** The VR tab's controls, in the in-app guide's words. */
const CONTROLS = [
  {
    term: "Distance · Height · Left / right",
    body: "How far in front of you the panel sits, how far up or down from your eyes, and how far to the side, all in centimetres. A minus height is below your eye line; a minus left / right is to the left.",
  },
  {
    term: "Size",
    body: "The panel's width in centimetres. Its height follows the widget's own shape. If text looks soft, make the panel bigger or bring it closer.",
  },
  {
    term: "Tilt · Turn · Roll",
    body: "Each panel faces you wherever you put it. Tilt leans the top edge away from you, Turn swings the right edge away, and Roll rotates it clockwise.",
  },
  {
    term: "Opacity",
    body: "Set per panel. Fade one that has to sit over the wheel until you can see your hands through it.",
  },
  {
    term: "− and +",
    body: "Beside every slider: one step a press, 1 cm, 1 degree or 5 % opacity, for the small adjustments that are hard to make by dragging.",
  },
  {
    term: "Recentre",
    body: "Positions are measured from where your head was at the last recentre. Recentre in LMU and the panels move with the cockpit, so they stay where you put them.",
  },
] as const;

const MFD_STEPS = [
  {
    title: "Switch on the MFD",
    body: "Tick MFD in the widget list and the pit menu and driving aids get a panel of their own.",
  },
  {
    title: "Press a wheel button",
    body: "The ▲ ▼ + − buttons you already use work in the headset exactly as on screen. Any of them brings the MFD up, with the row + and − will change highlighted.",
  },
  {
    title: "It hides itself",
    body: "3, 5, 10 or 20 seconds after your last press; 3 is the same as on screen. A Show / hide binding brings it up just to read it.",
  },
] as const;

const SETUP_STEPS = [
  {
    title: "Install SteamVR",
    body: "It is free on Steam. If it is missing, the line under the VR switch in Apex says so.",
  },
  {
    title: "Start LMU with SteamVR",
    body: "When you press Play in Steam, pick the SteamVR launch option. Started any other way, LMU runs through a different VR runtime and no SteamVR panel can appear.",
  },
  {
    title: "Switch on VR in Apex",
    body: "Turn on Show in VR headset. Before or after the game, either works. If SteamVR closes, Apex waits and reconnects when it comes back.",
  },
  {
    title: "Place the panels",
    body: "The speedo and relative are on to begin with. Add the rest from the widget list and place each one with the headset on.",
  },
] as const;

export default function LmuVrOverlaysPage() {
  return (
    <>
      <JsonLd data={buildAioBreadcrumbJsonLd("vr")} />
      <JsonLd data={buildAioWebPageJsonLd("vr")} />

      <AioPageHero
        kicker="Apex AIO · VR headset · SteamVR"
        title={
          <>
            LMU VR Overlays <span className="text-gradient">in your headset</span>
          </>
        }
        lead={
          <>
            Your <strong className="text-ink">Le Mans Ultimate overlays</strong> inside the VR headset: the
            speedo, relative, standings, fuel, tyres, track map and the rest, each on{" "}
            <strong className="text-ink">its own panel, fixed in the cockpit</strong> where you put it. They
            are drawn by SteamVR from outside the game, the way fpsVR draws its panels, so nothing is
            injected into LMU.
          </>
        }
        stats={[
          { value: String(VR_WIDGET_IDS.length), label: "Widgets in the headset" },
          { value: "1 cm · 1°", label: "Each adjustment step" },
          { value: "0", label: "Injected into LMU" },
        ]}
        actions={
          <Button href="#pimax" variant="outline" size="lg">
            {PIMAX.name} {PIMAX.product} · code {PIMAX.code}
          </Button>
        }
        points={["Every widget its own panel", "Fixed in the cockpit, not your head", "The MFD on your wheel buttons"]}
        visualCaption="VR · Headset view"
        visualMeta="Illustration"
        visual={<VrCockpitMock />}
      />

      <PimaxVrPanel />

      {/* 01 · What it is: prose on the left, the facts as a spec sheet on the right */}
      <section id="vr" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <SectionHeading
              index="01"
              label="VR headset · How it works"
              title="A Le Mans Ultimate VR HUD that stays where you put it"
            />
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-muted">
              <p>
                On a monitor, Apex draws its widgets over the game&rsquo;s window. A headset never shows that
                window, so the VR tab in Apex AIO puts each widget on a panel of its own, inside the cockpit. Put the
                relative by the left mirror and the speedo under the dash, and each stays where it is while
                you look around, rather than following your head.
              </p>
              <p>
                The panels come from Apex, not from the game. SteamVR draws them over LMU&rsquo;s picture from
                outside the game, the same way fpsVR draws its panels, so nothing is injected into Le Mans
                Ultimate and anti-cheat has nothing to see. With VR switched off, none of it runs.
              </p>
              <p>
                It needs SteamVR, with LMU started through its SteamVR launch option. It should work with any
                headset that runs through SteamVR, and so far it has been tested on a PSVR2. Our official VR
                partner is{" "}
                <a href="#pimax" className="text-cyan hover:underline">
                  {PIMAX.name}
                </a>
                , whose {PIMAX.product} runs SteamVR games through Pimax Play.
              </p>
            </div>
          </div>

          <Reveal delay={120} className="lg:col-span-5 lg:pt-24">
            <div className="border border-line bg-base/70">
              <p className="border-b border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">
                VR headset · spec
              </p>
              <dl>
                {VR_SPEC.map(([label, value]) => (
                  <div
                    key={label}
                    className="grid grid-cols-[1fr_auto] items-baseline gap-4 border-b border-line/70 px-4 py-3 last:border-0"
                  >
                    <dt className="text-sm text-muted">{label}</dt>
                    <dd className="text-right font-mono text-sm text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 02 · The VR tab, working, beside the view it drives */}
      <section id="vr-tab" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail">
          <SectionHeading
            index="02"
            label="VR tab · Working copy"
            title="Place every VR panel from one tab"
            lead="Switch widgets on, pick one under Adjust and move it. In the app the headset follows as you drag, so the easiest way is to set it up with the headset on. Try it below: this is a working copy of the tab, beside a drawing of the view it puts panels in."
          />

          <VrStudio />

          <div className="mt-12 border-t border-line pt-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan">
              In the headset · {VR_WIDGET_IDS.length} widgets
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {VR_WIDGET_IDS.map((id) => (
                <li key={id} className="border border-line bg-base px-3 py-1.5 font-mono text-xs text-ink">
                  {VR_LABELS[id]}
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-3xl text-sm text-subtle">
              Each panel is drawn by the same widget you would see on screen, so what each one shows is on the{" "}
              <Link href="/lmu-overlays" className="text-cyan hover:underline">
                LMU overlays
              </Link>{" "}
              page.
            </p>
          </div>
        </div>
      </section>

      {/* 03 · The controls, as a glossary */}
      <section id="placement" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              index="03"
              label="Adjust · Placement"
              title="Distance, height, tilt: one centimetre at a time"
              lead="Every control moves one centimetre or one degree at a time, live, so a panel can be set exactly where your eyes fall on it, with the headset on. Reset this widget puts the picked panel back where it started and leaves the others alone."
            />
          </div>
          <dl className="border-t border-line lg:col-span-7">
            {CONTROLS.map((item) => (
              <div key={item.term} className="border-b border-line py-5">
                <dt className="font-mono text-[11px] uppercase tracking-[0.22em] text-cyan">{item.term}</dt>
                <dd className="mt-2 text-muted">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* 04 · The MFD: three steps */}
      <section id="mfd" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail">
          <SectionHeading
            index="04"
            label="MFD · In the headset"
            title="The LMU pit menu in VR, on your wheel buttons"
            lead="Reading the pit menu through a lens, at speed, can take longer than a glance at a monitor. So the headset MFD comes up when you press a pit-menu button, stays as long as you choose, and then gets out of the way."
          />

          <ol className="grid gap-px overflow-hidden border border-line bg-line md:grid-cols-3">
            {MFD_STEPS.map((step, i) => (
              <li key={step.title} className="bg-base p-6">
                <div className="flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.24em]">
                  <span className="tabular-nums text-cyan">{String(i + 1).padStart(2, "0")}</span>
                  {i < MFD_STEPS.length - 1 && (
                    <span aria-hidden className="hidden text-subtle md:inline">
                      →
                    </span>
                  )}
                </div>
                <h3 className="mt-4 font-display text-2xl font-bold uppercase tracking-wide text-ink">{step.title}</h3>
                <p className="mt-2 text-sm text-muted">{step.body}</p>
              </li>
            ))}
          </ol>

          <p className="mt-8 max-w-3xl text-muted">
            The bindings are the same ones as in Settings → Controls: change one in either place and it changes
            in both. What the MFD itself can do, from tyres and fuel to brake bias and TC, is on the{" "}
            <Link href="/lmu-overlays#mfd" className="text-cyan hover:underline">
              LMU overlays page
            </Link>
            .
          </p>
        </div>
      </section>

      {/* 05 · The one thing it can't do */}
      <section id="hands" className="container-rail scroll-mt-aio py-20">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <SectionHeading
            index="05"
            label="Worth knowing · Before you place them"
            title="Why your hands go behind the panels"
            className="mb-0"
          />
          <div className="space-y-4 text-muted">
            <p>
              Panels always draw on top of the game, including your hands and the wheel. Every SteamVR
              overlay works like this, fpsVR included, because only the game itself can put something behind
              your hands, and anti-cheat does not allow anything to draw inside the game.
            </p>
            <div className="border-l-2 border-flag-amber/70 pl-5">
              <h3 className="text-lg font-bold text-ink">So place them clear of the wheel</h3>
              <ul className="mt-3 space-y-2 text-sm">
                <li>Above the dash, by the mirrors or down past the wheel rim all work well.</li>
                <li>If a panel has to sit over the wheel, lower its opacity so you can see your hands through it.</li>
                <li>If text looks soft, increase the panel&rsquo;s size or move it closer.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 06 · Before you start: a timeline */}
      <section id="setup" className="scroll-mt-aio border-y border-line bg-surface/30 py-20">
        <div className="container-rail">
          <SectionHeading
            index="06"
            label="Before you start"
            title="Set up LMU VR overlays in four steps"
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
              <h3 className="font-mono text-[11px] font-normal uppercase tracking-[0.24em] text-cyan">The status line</h3>
              <p className="mt-3 text-sm text-muted">
                The line under the switch says where things are up to. &ldquo;Waiting for SteamVR&rdquo; means
                Apex is ready and SteamVR is not running yet: start LMU in VR and the panels appear on their
                own. &ldquo;In your headset&rdquo; means they are up. Apex never starts SteamVR for you.
              </p>
            </div>
            <div className="border-l-2 border-flag-amber/70 pl-5">
              <h3 className="font-mono text-[11px] font-normal uppercase tracking-[0.24em] text-flag-amber">
                Quest over Link or Virtual Desktop
              </h3>
              <p className="mt-3 text-sm text-muted">
                The same rule applies, and it matters more. Both use their own VR runtime by default, so LMU has
                to be launched with the SteamVR option or the panels will not show.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-rail py-16">
        <p className="max-w-3xl text-muted">
          Racing on a monitor as well? The same widgets go over the sim or into OBS on the{" "}
          <Link href="/lmu-overlays" className="text-cyan hover:underline">
            LMU overlays
          </Link>{" "}
          page, and the{" "}
          <Link href="/lmu-race-engineer" className="text-cyan hover:underline">
            race engineer
          </Link>{" "}
          answers on push-to-talk, which needs nothing on screen at all. Racing RaceRoom too? The same VR tab
          puts its widgets in the headset there, rating and reputation included:{" "}
          <Link href="/raceroom-vr-overlays" className="text-cyan hover:underline">
            RaceRoom VR overlays
          </Link>
          .
        </p>
      </section>

      <AioFaq heading="LMU VR questions" items={PAGE_FAQ} className="border-t border-line" />

      <AioRelatedPages current="vr" />

      <AioTrialCta body="VR panels come with every overlay, the race engineer, setups, the pit wall and Review. One subscription, everything included." />
    </>
  );
}
