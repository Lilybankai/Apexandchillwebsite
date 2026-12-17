import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppTabFrame, TabCard } from "@/components/aio/mocks/AppChrome";

/**
 * The Practice tab, rebuilt from `practice-panel.js` and `practice-habits.js`:
 * five KPI cards, the AI Coach's three takeaways, the corner heatmap and
 * "Your driving". The words follow the app's own (Accuracy bands Great, Good,
 * Fair and "Work on it"; "Powered by Apex AI"). Representative data.
 */
const KPIS = [
  { label: "Best lap", value: "1:42.906", note: "Lap 11 of 18" },
  { label: "Theoretical best", value: "1:42.381", note: "Your best corners, joined" },
  { label: "Accuracy", value: "78", note: "Good · ▲ 6 vs last session", tone: "good" as const },
  { label: "Consistency", value: "±0.41s", note: "Spread of valid laps" },
  { label: "Gap to leaderboard", value: "+0.82s", note: "Fastest fair lap", tone: "warn" as const },
];

const TAKEAWAYS = [
  "Most of your time goes in C5: you brake about 12 m before the target lap and roll into the apex 7 km/h slower.",
  "Your exits are good. C9 and C11 are as quick as the target, so leave them alone.",
  "Pick one change for the next run: brake later into C5, and keep the rest of the lap as it is.",
];

/** Corner-by-corner accuracy, as the heatmap colours it: four parts per corner. */
const HEAT: { c: string; parts: [number, number, number, number] }[] = [
  { c: "C1", parts: [88, 82, 90, 85] },
  { c: "C2", parts: [74, 69, 81, 77] },
  { c: "C3", parts: [91, 88, 86, 90] },
  { c: "C4", parts: [80, 76, 84, 79] },
  { c: "C5", parts: [48, 61, 72, 52] },
  { c: "C6", parts: [83, 80, 88, 84] },
  { c: "C7", parts: [70, 74, 66, 71] },
];
const PARTS = ["Braking", "Throttle", "Line", "Speed"];

function heat(v: number) {
  if (v >= 85) return "bg-success/70";
  if (v >= 70) return "bg-success/35";
  if (v >= 55) return "bg-flag-amber/50";
  return "bg-flag-red/60";
}

const HABITS = [
  "Brakes early into C5 on 22 of 30 laps.",
  "Trail-brakes well into C1 and C3, letting off smoothly to the apex.",
  "Lifts and coasts before C7 on most laps: about 0.2 s of nothing.",
  "Within 1% of your best by lap 4, on average across the last five sessions.",
];

export function PracticeTabMock({ className }: { className?: string }) {
  return (
    <AppTabFrame tab="Practice" meta="Practice · 18 laps · vs your best" className={className}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {KPIS.map((k) => (
          <div key={k.label} className="rounded-lg border border-line bg-surface/30 p-2.5">
            <div className="font-display text-[9px] uppercase tracking-widest text-subtle">{k.label}</div>
            <div
              className={cn(
                "mt-1 font-mono text-lg leading-none",
                k.tone === "good" ? "text-success" : k.tone === "warn" ? "text-flag-amber" : "text-ink",
              )}
            >
              {k.value}
            </div>
            <div className="mt-1 text-[10px] leading-tight text-subtle">{k.note}</div>
          </div>
        ))}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.15fr_1fr]">
        <TabCard
          label="AI Coach"
          aside={
            <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-widest text-accent-2">
              <Sparkles size={10} aria-hidden />
              Powered by Apex AI
            </span>
          }
        >
          <ol className="space-y-2">
            {TAKEAWAYS.map((t, i) => (
              <li key={i} className="grid grid-cols-[1.25rem_1fr] gap-2 text-[12.5px] leading-snug text-muted">
                <span className="font-mono text-[11px] text-cyan">{i + 1}</span>
                {t}
              </li>
            ))}
          </ol>
        </TabCard>

        <TabCard label="Corner by corner">
          <table className="w-full table-fixed border-separate border-spacing-[3px] text-[10px]">
            <thead>
              <tr>
                <th className="w-8" />
                {PARTS.map((p) => (
                  <th key={p} className="pb-1 text-left font-display font-normal uppercase tracking-wider text-subtle">
                    {p}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HEAT.map((row) => (
                <tr key={row.c}>
                  <td className="font-mono text-subtle">{row.c}</td>
                  {row.parts.map((v, i) => (
                    <td key={i} className={cn("h-5 rounded-sm text-center font-mono text-[10px] text-ink", heat(v))}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </TabCard>
      </div>

      <TabCard label="Your driving · Spa · GT3 · 5 sessions" className="mt-3">
        <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
          {HABITS.map((h) => (
            <li key={h} className="flex gap-2 text-[12.5px] leading-snug text-muted">
              <span aria-hidden className="mt-[7px] h-px w-3 shrink-0 bg-cyan/70" />
              {h}
            </li>
          ))}
        </ul>
      </TabCard>
    </AppTabFrame>
  );
}
