import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * The training widgets, rebuilt from the app's `overlay/css/training*.css`
 * and the widgets' own scripts: a dark card with a brand hairline on its top
 * edge, no title bar, one big number per card. Red and green mean losing and
 * gaining time and nothing else; the reference lap is always a dotted white
 * line and the driver a solid colour.
 *
 * The widgets only: the Ghost HUD draws on the road ahead in the game, and
 * the site does not draw the game. Representative numbers, not live.
 */
const TW = {
  top: "rgba(15,17,28,0.97)",
  bot: "rgba(8,9,16,0.96)",
  hair: "rgba(255,255,255,0.07)",
  ref: "rgba(244,246,251,0.78)",
  grid: "rgba(255,255,255,0.06)",
  loss: "#ff5470",
  gain: "#35d07f",
  muted: "#6b7387",
  secondary: "#aeb6c8",
} as const;

/** `.tw--card`: the training card, with its brand hairline. */
export function TrainingCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn("relative rounded-2xl border px-5 py-4 text-ink", className)}
      style={{
        background: `linear-gradient(180deg, ${TW.top}, ${TW.bot})`,
        borderColor: TW.hair,
        boxShadow: "0 18px 40px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.05)",
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-px left-[22px] right-[22px] h-0.5 rounded-sm opacity-75"
        style={{
          background:
            "linear-gradient(90deg, transparent, #22d3ee 18%, #8b5cf6 62%, #ec4899 85%, transparent)",
        }}
      />
      {children}
    </div>
  );
}

/** Brake Cue: a glowing red pill, lit about 0.7 s before the reference braked. */
export function BrakeCueMock({ className }: { className?: string }) {
  return (
    <div
      className={cn("relative flex h-[84px] items-center justify-center overflow-hidden rounded-[18px]", className)}
      style={{
        background: "linear-gradient(180deg, #ff4d68 0%, #e3223f 100%)",
        boxShadow:
          "inset 0 0 0 1px rgba(255,170,185,0.55), inset 0 1px 0 rgba(255,220,226,0.6), 0 0 36px rgba(255,64,96,0.6)",
      }}
    >
      <span className="pl-[0.22em] font-display text-[44px] font-bold leading-none tracking-[0.22em] text-white">BRAKE</span>
      <span className="absolute bottom-1.5 right-5 font-display text-[15px] font-semibold tabular-nums tracking-wider text-white">
        38 m
      </span>
      {/* The bar drains as the braking point arrives. */}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-black/20">
        <span className="block h-full w-[42%] bg-white/80" />
      </span>
    </div>
  );
}

/* Corner Analysis: speed against distance through C5, you vs the reference. */
const CW = 386;
const CH = 132;
/** Reference and driver speed, km/h, every 10 m through the corner. */
const REF_KPH = [262, 258, 244, 214, 182, 152, 128, 112, 104, 101, 103, 110, 122, 136, 151, 166, 180, 193, 204];
const YOU_KPH = [262, 259, 251, 228, 190, 150, 121, 104, 96, 94, 97, 105, 117, 131, 147, 162, 176, 189, 201];
const KMIN = 85;
const KMAX = 270;
const x = (i: number) => (i / (REF_KPH.length - 1)) * CW;
const y = (kph: number) => CH - ((kph - KMIN) / (KMAX - KMIN)) * CH;
const pathOf = (arr: readonly number[]) => arr.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
/** The metres where you were slower, as one shaded band each. */
const SLOWER = YOU_KPH.map((v, i) => (v < REF_KPH[i] - 1 ? i : -1)).filter((i) => i >= 0);

export function CornerAnalysisMock({ className }: { className?: string }) {
  return (
    <TrainingCard className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: TW.secondary }}>
          Last corner
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.16em]" style={{ color: TW.muted }}>
          vs your best
        </span>
      </div>
      <div className="mt-1 flex items-baseline gap-4">
        <span className="font-display text-4xl font-bold">C5</span>
        <span
          className="font-display text-4xl font-bold tabular-nums"
          style={{ color: TW.loss, textShadow: "0 0 24px rgba(255,84,112,0.45)" }}
        >
          +0.31s
        </span>
      </div>
      <p className="mt-1 font-mono text-xs" style={{ color: TW.secondary }}>
        Apex speed <span style={{ color: TW.loss }}>−7 km/h</span> · braked 12 m early
      </p>

      <svg viewBox={`0 0 ${CW} ${CH}`} className="mt-3 block h-auto w-full" role="img" aria-label="Speed through corner 5: your line dips below the dotted reference from the braking point to the apex">
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1={0} x2={CW} y1={CH * f} y2={CH * f} stroke={TW.grid} />
        ))}
        {SLOWER.map((i) => (
          <rect
            key={i}
            x={Math.max(0, x(i) - CW / (REF_KPH.length - 1) / 2)}
            y={0}
            width={CW / (REF_KPH.length - 1)}
            height={CH}
            fill="rgba(255,84,112,0.10)"
          />
        ))}
        <path d={pathOf(REF_KPH)} fill="none" stroke={TW.ref} strokeWidth={2} strokeDasharray="2 5" strokeLinecap="round" />
        <path d={pathOf(YOU_KPH)} fill="none" stroke={TW.loss} strokeWidth={2.5} strokeLinejoin="round" />
      </svg>

      <p className="mt-3 text-sm text-ink">Brake later and carry more speed to the apex.</p>
      <p className="mt-2 border-t pt-2 font-mono text-[11px] uppercase tracking-[0.16em]" style={{ borderColor: TW.hair, color: TW.muted }}>
        Next <span className="text-ink">C6</span> · brake in 163 m
      </p>
    </TrainingCard>
  );
}

/** Lap Strip: the lap against the one you're chasing, sector by sector, a dot per corner. */
const CORNER_DOTS = [0.04, -0.02, 0.01, 0.06, 0.31, -0.05, 0.12, -0.03, 0.02, 0.09, -0.01];
const SECTORS = [
  { s: "S1", d: "+0.08", t: "31.442", loss: true },
  { s: "S2", d: "+0.29", t: "42.118", loss: true },
  { s: "S3", d: "−0.06", t: "29.870", loss: false },
];

export function LapStripMock({ className }: { className?: string }) {
  return (
    <TrainingCard className={className}>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: TW.secondary }}>
          VS <span className="text-ink">R. Delacroix</span> · board lap
        </span>
        <span className="font-display text-2xl font-bold tabular-nums" style={{ color: TW.loss }}>
          +0.31
        </span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {SECTORS.map((sec) => (
          <div key={sec.s} className="rounded-lg border px-2.5 py-2" style={{ borderColor: TW.hair, background: "rgba(255,255,255,0.03)" }}>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em]" style={{ color: TW.muted }}>
              {sec.s}
            </div>
            <div className="font-display text-lg font-bold tabular-nums" style={{ color: sec.loss ? TW.loss : TW.gain }}>
              {sec.d}
            </div>
            <div className="font-mono text-[11px] tabular-nums" style={{ color: TW.secondary }}>
              {sec.t}
            </div>
          </div>
        ))}
      </div>
      <div className="relative mt-4 h-4" aria-label="One dot per corner, red where time was lost and green where it was gained" role="img">
        <span aria-hidden className="absolute inset-x-0 top-1/2 h-px" style={{ background: TW.hair }} />
        {CORNER_DOTS.map((d, i) => {
          const big = Math.abs(d) > 0.1;
          return (
            <span
              key={i}
              aria-hidden
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                left: `${4 + (i / (CORNER_DOTS.length - 1)) * 92}%`,
                width: big ? 11 : 7,
                height: big ? 11 : 7,
                background: d > 0.015 ? TW.loss : d < -0.015 ? TW.gain : TW.muted,
              }}
            />
          );
        })}
      </div>
    </TrainingCard>
  );
}

/** Focus: the live coach's work list, as the training layer shows it. */
export function FocusCardMock({ className }: { className?: string }) {
  return (
    <TrainingCard className={className}>
      <div className="flex items-baseline justify-between">
        <span className="font-mono text-[11px] uppercase tracking-[0.2em]" style={{ color: TW.secondary }}>
          Focus
        </span>
        <span className="rounded-full bg-cyan/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-cyan">Next</span>
      </div>
      <div className="mt-1 flex items-baseline gap-3">
        <span className="font-display text-3xl font-bold">C5</span>
        <span className="text-[1rem] text-ink">Brake ten metres later</span>
      </div>
      <p className="mt-1 font-mono text-xs" style={{ color: TW.secondary }}>
        Costing <span style={{ color: TW.loss }}>0.31 s</span> a lap
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {["C9 · exit speed", "C2 · turn in earlier"].map((chip) => (
          <span key={chip} className="rounded-full border px-2.5 py-1 font-mono text-[11px]" style={{ borderColor: TW.hair, color: TW.secondary }}>
            {chip}
          </span>
        ))}
      </div>
      <p className="mt-3 border-t pt-2 font-mono text-[11px] uppercase tracking-[0.16em]" style={{ borderColor: TW.hair, color: TW.gain }}>
        ✓ C7 · C11 improved
      </p>
    </TrainingCard>
  );
}
