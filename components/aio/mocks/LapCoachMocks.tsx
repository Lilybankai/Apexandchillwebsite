import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppTabFrame, TabCard } from "@/components/aio/mocks/AppChrome";

/**
 * Review's Coach sub-tab and the leaderboard's fair-comparison chips, rebuilt
 * from `review-coach.js`, `show-me.js` and `fair-chips.js`. The phase names,
 * the "tow/car, not you" share, the step bar and the chip wording are the
 * app's own. Representative data.
 */

const WHERE = [
  { c: "C5", loss: "0.31", phase: "Braking", tip: "Brake 12 m later; they're off the brake by the apex." },
  { c: "C9", loss: "0.18", phase: "Exit", tip: "Back on the throttle sooner. Same line, earlier power." },
  { c: "C2", loss: "0.11", phase: "Mid-corner", tip: "Carry 5 km/h more to the apex." },
];

/** One corner's loss split by phase, in seconds; the grey share is the tow or the car. */
const SPLIT = [
  { phase: "Braking", s: 0.17 },
  { phase: "Turn-in", s: 0.04 },
  { phase: "Mid-corner", s: 0.05 },
  { phase: "Exit", s: 0.03 },
  { phase: "Exit run", s: 0.02, notYou: true },
];
const SPLIT_TOTAL = SPLIT.reduce((t, p) => t + p.s, 0);

export function ReviewCoachMock({ className }: { className?: string }) {
  return (
    <AppTabFrame tab="Review · Coach" meta="Race · lap 14 vs board lap" className={className}>
      <p className="font-display text-lg font-bold uppercase tracking-wide text-ink">0.62 s in three corners</p>
      <ul className="mt-2 space-y-1.5">
        {[
          "C5 is the big one: you brake earlier and arrive slower.",
          "Your exits are close everywhere but C9.",
          "Sector 3 is already as quick as theirs.",
        ].map((t) => (
          <li key={t} className="flex gap-2 text-[12.5px] text-muted">
            <span aria-hidden className="mt-[7px] h-px w-3 shrink-0 bg-cyan/70" />
            {t}
          </li>
        ))}
      </ul>

      <div className="mt-3 grid gap-3 lg:grid-cols-2">
        <TabCard label="Where the time goes">
          <ul className="divide-y divide-line">
            {WHERE.map((w) => (
              <li key={w.c} className="grid grid-cols-[2.25rem_3.25rem_1fr] items-baseline gap-2 py-2">
                <span className="font-display text-sm font-bold text-ink">{w.c}</span>
                <span className="font-mono text-xs text-flag-red">+{w.loss}s</span>
                <span className="text-[12px] leading-snug text-muted">
                  <span className="mr-1.5 font-mono text-[10px] uppercase tracking-wider text-subtle">{w.phase}</span>
                  {w.tip}
                </span>
              </li>
            ))}
          </ul>
        </TabCard>

        <TabCard label="Corner by corner · C5">
          <div className="flex h-6 overflow-hidden rounded-sm" role="img" aria-label="Corner 5 loss split by phase, mostly braking, with a small grey share put down to the car">
            {SPLIT.map((p) => (
              <span
                key={p.phase}
                className={cn("h-full border-r border-base", p.notYou ? "bg-subtle/40" : "bg-flag-red/70")}
                style={{ width: `${(p.s / SPLIT_TOTAL) * 100}%` }}
              />
            ))}
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
            {SPLIT.map((p) => (
              <li key={p.phase} className="flex items-baseline justify-between gap-2 text-[11px]">
                <span className={p.notYou ? "text-subtle" : "text-muted"}>{p.phase}</span>
                <span className={cn("font-mono", p.notYou ? "text-subtle" : "text-ink")}>
                  +{p.s.toFixed(2)}
                  {p.notYou && <span className="ml-1 text-[9px] uppercase">tow/car, not you</span>}
                </span>
              </li>
            ))}
          </ul>
        </TabCard>
      </div>

      <ShowMeBar className="mt-3" />
    </AppTabFrame>
  );
}

/** Show me's step bar: one step at a time, each zooming the map and charts to its corner. */
export function ShowMeBar({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 rounded-lg border border-cyan/40 bg-cyan/[0.06] px-3 py-2.5", className)}>
      <span className="shrink-0 rounded bg-cyan/15 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-cyan">
        1 of 3 · C5 · Brake later
      </span>
      <span className="min-w-0 flex-1 text-[12.5px] text-ink">
        You brake 12 m before they do, and reach the apex 7 km/h slower.
      </span>
      <span className="flex shrink-0 gap-1 text-muted" aria-hidden>
        <ChevronLeft size={16} />
        <ChevronRight size={16} className="text-cyan" />
      </span>
    </div>
  );
}

type Sev = "drop" | "warn" | "info";
type BoardRow = { pos: number; name: string; lap: string; me?: boolean; pick?: boolean; chips: { sev: Sev; text: string }[] };

const BOARD: BoardRow[] = [
  { pos: 1, name: "A. Moreau", lap: "1:41.204", chips: [{ sev: "warn", text: "≈0.4 s of the gap is fuel (18 L)" }, { sev: "info", text: "likely low fuel, fresh tyres" }] },
  { pos: 2, name: "K. Brandt", lap: "1:41.633", chips: [{ sev: "drop", text: "track 12 °C cooler" }] },
  { pos: 3, name: "S. Okoye", lap: "1:41.980", pick: true, chips: [] },
  { pos: 4, name: "L. Haas", lap: "1:42.115", chips: [{ sev: "warn", text: "different car (BoP)" }] },
  { pos: 5, name: "You", lap: "1:42.906", me: true, chips: [] },
];

const SEV: Record<Sev, string> = {
  drop: "border-flag-red/50 bg-flag-red/10 text-flag-red",
  warn: "border-flag-amber/50 bg-flag-amber/10 text-flag-amber",
  info: "border-line bg-surface/60 text-muted",
};

/** A leaderboard card with the fair-comparison pills under each row. */
export function FairChipsBoardMock({ className }: { className?: string }) {
  return (
    <AppTabFrame tab="Review · Leaderboard" meta="Spa · GT3 · dry" className={className}>
      <ul className="divide-y divide-line">
        {BOARD.map((r) => (
          <li key={r.pos} className={cn("px-2 py-2", r.me && "bg-cyan/[0.07]")}>
            <div className="grid grid-cols-[1.5rem_1fr_auto] items-baseline gap-3">
              <span className="font-mono text-xs text-subtle">{r.pos}</span>
              <span className={cn("text-[13px]", r.me ? "font-bold text-cyan" : "text-ink")}>{r.name}</span>
              <span className="font-mono text-[13px] text-ink">{r.lap}</span>
            </div>
            {(r.chips.length > 0 || r.pick) && (
              <div className="mt-1.5 flex flex-wrap gap-1.5 pl-[2.25rem]">
                {r.pick && (
                  <span className="rounded-full border border-cyan/50 bg-cyan/10 px-2 py-0.5 font-mono text-[10px] text-cyan">
                    fair pick
                  </span>
                )}
                {r.chips.map((c) => (
                  <span key={c.text} className={cn("rounded-full border px-2 py-0.5 font-mono text-[10px]", SEV[c.sev])}>
                    {c.text}
                  </span>
                ))}
              </div>
            )}
          </li>
        ))}
      </ul>
    </AppTabFrame>
  );
}
