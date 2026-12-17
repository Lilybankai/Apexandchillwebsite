import { AlertTriangle, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppTabFrame, TabCard } from "@/components/aio/mocks/AppChrome";

/**
 * The Wheel tab in Le Mans Ultimate mode, rebuilt from `wheel-panel.js`,
 * `wheel-logic.js` and the tab's alpha notice in `index.html`. Slider names
 * and groups are the app's own; the one-line descriptions are paraphrased
 * from the tab. Only LMU's sliders are shown. Representative values.
 */
const STEPS = ["Pick your wheel", "Install vJoy", "Bind steering to vJoy in LMU", "Calibrate", "Set wheel rotation"];

const FEEL: { name: string; value: number; note: string }[] = [
  { name: "FFB gain", value: 62, note: "Overall strength of the force." },
  { name: "Kerbs", value: 45, note: "How hard the kerbs come through." },
  { name: "Road", value: 30, note: "Bumps and texture from the surface." },
  { name: "Tyre slips", value: 40, note: "A buzz as the tyres start to slide." },
];
const REAL_CAR: { name: string; value: number; note: string }[] = [
  { name: "Understeer drop-off", value: 55, note: "Goes lighter as the fronts let go." },
  { name: "Oversteer cue", value: 35, note: "Pulls towards opposite lock as the rear slides." },
  { name: "Lock-ups", value: 50, note: "Judders when a wheel locks." },
];

function Slider({ name, value, note, safety }: { name: string; value: number; note: string; safety?: boolean }) {
  return (
    <div className="py-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className={cn("text-[12.5px]", safety ? "text-flag-amber" : "text-ink")}>{name}</span>
        <span className="font-mono text-[11px] text-muted">{value}%</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-line">
        <div className={cn("h-full rounded-full", safety ? "bg-flag-amber" : "bg-cyan")} style={{ width: `${value}%` }} />
      </div>
      <p className="mt-1 text-[10.5px] text-subtle">{note}</p>
    </div>
  );
}

export function WheelTabMock({ className }: { className?: string }) {
  return (
    <AppTabFrame tab="Wheel" meta="Le Mans Ultimate · Car lock 400° (GT3, auto per class)" className={className}>
      <div className="flex gap-3 rounded-lg border border-flag-amber/40 bg-flag-amber/10 p-3">
        <AlertTriangle size={16} className="mt-0.5 shrink-0 text-flag-amber" aria-hidden />
        <div className="text-[12px] leading-snug text-muted">
          <p className="font-semibold text-flag-amber">Early alpha: expect issues</p>
          <p className="mt-0.5">
            Switch it on with the car stationary and your hands off the wheel. Keep the Output limit low, and use your
            wheelbase&apos;s own software as a safety limit.
          </p>
        </div>
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-3">
          <TabCard label="Set-up">
            <ol className="space-y-1.5">
              {STEPS.map((s, i) => (
                <li key={s} className="flex items-center gap-2 text-[12.5px] text-ink">
                  <span
                    className={cn(
                      "flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                      i < 4 ? "bg-success/20 text-success" : "border border-line text-subtle",
                    )}
                  >
                    {i < 4 ? <Check size={10} aria-hidden /> : <span className="font-mono text-[9px]">{i + 1}</span>}
                  </span>
                  {s}
                </li>
              ))}
            </ol>
          </TabCard>
          <TabCard label="Profiles">
            <div className="flex items-center justify-between gap-2 rounded border border-cyan/40 bg-cyan/[0.06] px-2.5 py-2">
              <span className="text-[12.5px] text-ink">Endurance GT3</span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-cyan">LMU · in use</span>
            </div>
            <p className="mt-2 text-[11px] text-subtle">Changes save into the profile in use as you make them.</p>
          </TabCard>
          <TabCard label="Auto-tune">
            <ul className="space-y-1 text-[12px] text-muted">
              <li>Auto strength · learned for this car</li>
              <li>Wobble guard · on</li>
              <li>Understeer point · learned</li>
            </ul>
          </TabCard>
        </div>

        <div className="space-y-3">
          <TabCard label="Feel">
            {FEEL.map((s) => (
              <Slider key={s.name} {...s} />
            ))}
          </TabCard>
          <TabCard label="Real-car feel">
            {REAL_CAR.map((s) => (
              <Slider key={s.name} {...s} />
            ))}
          </TabCard>
          <TabCard label="Advanced">
            <Slider name="Output limit (safety)" value={30} note="The most force ever sent to the wheel. Starts at 30%." safety />
          </TabCard>
        </div>
      </div>
    </AppTabFrame>
  );
}
