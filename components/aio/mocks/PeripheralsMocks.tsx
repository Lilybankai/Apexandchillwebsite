import { cn } from "@/lib/utils";
import { AppTabFrame, TabCard } from "@/components/aio/mocks/AppChrome";

/**
 * The Peripherals tab, rebuilt from `peripherals-panel.js`, `peripherals-logic.js`
 * and `electron/peripherals/*`: the gallery of your rig (a card per device,
 * showing its own lights), a device page with the light editor, and the
 * shaker and pedal effects with their meters. The device names, the default
 * bar (4 green, 3 yellow, 2 red, 1 blue) and the effect names are the app's
 * own. The app's UI only: no drawing of a wheel or a rig.
 */

const BAR = ["#35d07f", "#35d07f", "#35d07f", "#35d07f", "#ffb020", "#ffb020", "#ffb020", "#ff5470", "#ff5470", "#3d8bff"];
/** The point each light comes on, as a percentage of the car's maximum RPM. */
const BAR_AT = [80, 82, 84, 86, 88, 90, 92, 94, 96, 98];

/** A row of rev lights. `lit` is how many are on, from the left. */
export function RevBar({ lit = BAR.length, size = "md", className }: { lit?: number; size?: "sm" | "md"; className?: string }) {
  return (
    <div className={cn("flex", size === "sm" ? "gap-1" : "gap-1.5", className)} aria-hidden>
      {BAR.map((colour, i) => (
        <span
          key={i}
          className={cn("rounded-full", size === "sm" ? "h-2.5 w-2.5" : "h-5 w-5")}
          style={
            i < lit
              ? { background: colour, boxShadow: `0 0 ${size === "sm" ? 6 : 12}px ${colour}` }
              : { background: "rgba(255,255,255,0.08)" }
          }
        />
      ))}
    </div>
  );
}

const DEVICES: { name: string; kind: string; state: string; tone: "on" | "new" | "named"; lit?: number }[] = [
  { name: "MOZA R12 · KS wheel", kind: "Wheelbase and rim lights", state: "Lights by Apex", tone: "on", lit: 7 },
  { name: "Fanatec Podium GT3 rim", kind: "Rim rev lights", state: "New · tell us how it goes", tone: "new", lit: 5 },
  { name: "SimHub light bar", kind: "Arduino, 16 lights", state: "Connected", tone: "on", lit: 9 },
  { name: "Asetek La Prima", kind: "Wheelbase", state: "Named · lights by RaceHub", tone: "named" },
  { name: "Simucube", kind: "Wheelbase", state: "Named · not driven", tone: "named" },
  { name: "Shakers · USB sound card", kind: "Bass shakers, left and right", state: "7 effects on", tone: "on" },
];

const TONE = {
  on: "text-success",
  new: "text-flag-amber",
  named: "text-subtle",
} as const;

/** The gallery: a card per device Apex found. */
export function PeripheralsGalleryMock({ className }: { className?: string }) {
  return (
    <AppTabFrame tab="Peripherals · Beta" meta="6 devices" className={className}>
      <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {DEVICES.map((d) => (
          <li key={d.name} className="rounded-lg border border-line bg-surface/30 p-3">
            <div className="flex h-7 items-center">
              {d.lit != null ? (
                <RevBar lit={d.lit} size="sm" />
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-widest text-subtle">No lights to drive</span>
              )}
            </div>
            <p className="mt-2 text-[13px] font-semibold text-ink">{d.name}</p>
            <p className="text-[11px] text-subtle">{d.kind}</p>
            <p className={cn("mt-1.5 font-mono text-[10px] uppercase tracking-wider", TONE[d.tone])}>{d.state}</p>
          </li>
        ))}
      </ul>
    </AppTabFrame>
  );
}

const FLAGS = [
  { name: "Blue flag", colour: "#3d8bff", on: true },
  { name: "Yellow in your sector", colour: "#ffb020", on: true },
  { name: "Pit limiter", colour: "#22d3ee", on: true },
  { name: "Chequered flag", colour: "#f4f6fb", on: true },
];

/** A device page: the lights large on the left, the settings on the right. */
export function RevLightEditorMock({ className }: { className?: string }) {
  return (
    <AppTabFrame tab="Peripherals · MOZA R12" meta="Lights by Apex" className={className}>
      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <div className="rounded-lg border border-line bg-[#05060b] p-4">
          <RevBar lit={10} />
          <div className="mt-2 flex gap-1.5">
            {BAR_AT.map((pct, i) => (
              <span key={i} className="w-5 text-center font-mono text-[8.5px] text-subtle">
                {pct}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-subtle">% of the car&apos;s maximum RPM. Click a light to change its colour or the point it comes on.</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {["Show on the wheel", "Find it on the wheel", "Reset to default"].map((b) => (
              <span key={b} className="rounded border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-muted">
                {b}
              </span>
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <TabCard label="Shift flash">
            <div className="flex items-baseline justify-between text-[12.5px]">
              <span className="text-ink">Flash at</span>
              <span className="font-mono text-cyan">98.5%</span>
            </div>
            <div className="mt-1.5 flex items-baseline justify-between text-[12.5px]">
              <span className="text-ink">Lights off the moment you change up</span>
              <span className="font-mono text-success">On</span>
            </div>
          </TabCard>
          <TabCard label="Flags">
            <ul className="space-y-1.5">
              {FLAGS.map((f) => (
                <li key={f.name} className="flex items-center justify-between text-[12.5px] text-ink">
                  <span className="flex items-center gap-2">
                    <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: f.colour }} />
                    {f.name}
                  </span>
                  <span className="font-mono text-[10px] uppercase text-success">On</span>
                </li>
              ))}
            </ul>
          </TabCard>
        </div>
      </div>
    </AppTabFrame>
  );
}

const SHAKERS = [
  { name: "Gear shift", level: 70, live: 0 },
  { name: "Kerbs", level: 60, live: 64 },
  { name: "Engine", level: 35, live: 38 },
  { name: "ABS", level: 55, live: 0 },
  { name: "Wheel lock-up", level: 65, live: 0 },
  { name: "Wheelspin", level: 50, live: 22 },
  { name: "Impacts", level: 80, live: 0 },
];
const PEDALS = [
  { pedal: "Brake", effects: ["ABS", "Front lock-up"] },
  { pedal: "Throttle", effects: ["Traction control", "Wheelspin", "Rev limiter", "Gear shift"] },
];

/** Bass shakers and pedal haptics: each effect's switch, strength, Feel it and live meter. */
export function ShakersMock({ className }: { className?: string }) {
  return (
    <AppTabFrame tab="Peripherals · Shakers" meta="Output: USB sound card (not the Windows default)" className={className}>
      <div className="grid gap-3 lg:grid-cols-[1.25fr_1fr]">
        <TabCard label="Bass shakers · left and right of the seat">
          <ul className="space-y-1.5">
            {SHAKERS.map((s) => (
              <li key={s.name} className="grid grid-cols-[6.5rem_1fr_3.5rem] items-center gap-2">
                <span className="text-[12px] text-ink">{s.name}</span>
                <span className="relative h-1.5 rounded-full bg-line">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-cyan/40" style={{ width: `${s.level}%` }} />
                  <span className="absolute inset-y-0 left-0 rounded-full bg-cyan" style={{ width: `${(s.live * s.level) / 100}%` }} />
                </span>
                <span className="rounded border border-line px-1.5 py-0.5 text-center font-mono text-[9px] uppercase text-muted">Feel it</span>
              </li>
            ))}
          </ul>
        </TabCard>
        <TabCard label="Pedal haptics · brake left, throttle right">
          {PEDALS.map((p) => (
            <div key={p.pedal} className="mb-2 last:mb-0">
              <p className="font-mono text-[10px] uppercase tracking-widest text-cyan">{p.pedal}</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {p.effects.map((e) => (
                  <span key={e} className="rounded-full border border-line bg-surface/60 px-2 py-0.5 text-[11px] text-ink">
                    {e}
                  </span>
                ))}
              </div>
            </div>
          ))}
          <p className="mt-2 text-[11px] text-subtle">Quiet in menus, replays and the pit lane.</p>
        </TabCard>
      </div>
    </AppTabFrame>
  );
}
