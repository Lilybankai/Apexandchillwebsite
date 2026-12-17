import { cn } from "@/lib/utils";
import { CLASS_COLOURS, Panel, T } from "@/components/overlay/OverlayMocks";

/**
 * The RaceRoom overlays, in the same Apex look as the LMU mocks (the same
 * panel, tokens and class colours, exported from OverlayMocks). Column heads
 * and pit-panel words are the app's own: RTG, R± and REP on the standings
 * (`standings.js`), and the RaceRoom Pit panel's groups and rows
 * (`r3epit.js`). Driver names are made up. Not live.
 */

type R3eRow = {
  pos: number;
  delta: string;
  state?: "gain" | "loss";
  name: string;
  gap: string;
  best: string;
  rtg: number;
  rd: string;
  rdState?: "gain" | "loss";
  rep: number;
  player?: boolean;
  fastest?: boolean;
};

const ROWS: R3eRow[] = [
  { pos: 1, delta: "▲1", state: "gain", name: "M. Lindqvist", gap: "LEADER", best: "1:36.204", rtg: 2214, rd: "+18", rdState: "gain", rep: 91, fastest: true },
  { pos: 2, delta: "▼1", state: "loss", name: "D. Ferreira", gap: "+1.842", best: "1:36.511", rtg: 2380, rd: "−6", rdState: "loss", rep: 88 },
  { pos: 3, delta: "—", name: "J. Okonkwo", gap: "+4.106", best: "1:36.733", rtg: 1962, rd: "+9", rdState: "gain", rep: 84 },
  { pos: 4, delta: "▲2", state: "gain", name: "You", gap: "+6.390", best: "1:36.980", rtg: 1847, rd: "+14", rdState: "gain", rep: 79, player: true },
  { pos: 5, delta: "▼1", state: "loss", name: "P. Novak", gap: "+7.215", best: "1:37.102", rtg: 2051, rd: "−11", rdState: "loss", rep: 72 },
  { pos: 6, delta: "—", name: "T. Ashworth", gap: "+11.48", best: "1:37.640", rtg: 1500, rd: "−3", rdState: "loss", rep: 70 },
];

const HEADS = ["POS", "±", "DRIVER", "GAP", "BEST", "RTG", "R±", "REP"] as const;

/** Standings in a RaceRoom ranked race: rating, projected change and reputation per driver. */
export function R3eStandingsMock({ className }: { className?: string }) {
  return (
    <Panel title="Standings" meta="P4" metaLarge flush className={className}>
      <div
        className="flex items-center justify-between border-b py-[4px] pl-[13px] pr-[10px] font-mono text-[10px] uppercase"
        style={{ background: T.header, borderColor: T.borderStrong, color: T.secondary, letterSpacing: "0.08em" }}
      >
        <span>Race · Ranked · Lap 9 / 14</span>
        <span style={{ color: T.muted }}>Zandvoort</span>
      </div>
      <table className="tabular w-full table-fixed border-collapse text-[11px]">
        <colgroup>
          <col className="w-[24px]" />
          <col className="w-[22px]" />
          <col />
          <col className="w-[50px]" />
          <col className="w-[54px]" />
          <col className="w-[38px]" />
          <col className="w-[30px]" />
          <col className="w-[30px]" />
        </colgroup>
        <thead>
          <tr style={{ borderBottom: `1px solid ${T.borderStrong}` }}>
            {HEADS.map((h, i) => (
              <th
                key={h}
                className={cn(
                  "px-[4px] py-[3px] font-display text-[9px] font-bold uppercase",
                  i === 2 ? "pl-[8px] text-left" : i < 2 ? "text-center" : "text-right",
                )}
                style={{ color: T.muted, letterSpacing: "0.1em" }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr
              key={r.pos}
              style={{
                borderBottom: `1px solid ${T.borderSoft}`,
                background: r.player ? "color-mix(in srgb, #22d3ee 16%, transparent)" : undefined,
                boxShadow: r.player
                  ? `inset 4px 0 0 ${T.cyan}, inset -3px 0 0 ${T.cyan}`
                  : r.fastest
                    ? `inset 3px 0 0 ${T.fastest}`
                    : undefined,
              }}
            >
              <td className="px-[4px] py-[4px] text-center font-display font-bold" style={{ color: r.player ? T.cyan : T.secondary }}>
                {r.pos}
              </td>
              <td
                className="px-[2px] py-[4px] text-center font-mono text-[10px]"
                style={{ color: r.state === "gain" ? T.gain : r.state === "loss" ? T.loss : T.muted }}
              >
                {r.delta}
              </td>
              <td
                className="overflow-hidden text-ellipsis whitespace-nowrap py-[4px] pl-[8px] pr-[4px]"
                style={{ color: T.primary, fontWeight: r.player ? 700 : undefined }}
              >
                <span className="mr-[6px] inline-block h-[8px] w-[8px] rounded-[2px] align-middle" style={{ background: CLASS_COLOURS.GT3 }} />
                {r.name}
              </td>
              <td className="whitespace-nowrap px-[4px] py-[4px] text-right font-mono" style={{ color: T.secondary }}>
                {r.gap}
              </td>
              <td
                className="whitespace-nowrap px-[4px] py-[4px] text-right font-mono"
                style={{ color: r.fastest ? T.fastest : T.secondary, fontWeight: r.fastest ? 700 : undefined }}
              >
                {r.best}
              </td>
              <td className="whitespace-nowrap px-[4px] py-[4px] text-right font-mono" style={{ color: T.secondary }}>
                {r.rtg}
              </td>
              <td
                className="whitespace-nowrap px-[4px] py-[4px] text-right font-mono text-[10px]"
                style={{ color: r.rdState === "gain" ? T.gain : T.loss }}
              >
                {r.rd}
              </td>
              <td className="whitespace-nowrap px-[4px] py-[4px] text-right font-mono" style={{ color: T.secondary }}>
                {r.rep}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

const LC_ROWS = [
  { rank: 1, name: "K. Vettori", lap: "1:34.881" },
  { rank: 2, name: "A. Halvorsen", lap: "1:34.902" },
  { rank: 3, name: "R. Castellano", lap: "1:34.967" },
  { rank: 211, name: "S. Weller", lap: "1:36.944" },
  { rank: 212, name: "You", lap: "1:36.980", player: true },
  { rank: 213, name: "M. Dąbrowski", lap: "1:36.991" },
];

/** In the Leaderboard Challenge the standings become the global board for the track and class. */
export function LeaderboardChallengeMock({ className }: { className?: string }) {
  return (
    <Panel title="Leaderboard" meta="#212" metaLarge flush className={className}>
      <div
        className="border-b py-[4px] pl-[13px] pr-[10px] font-mono text-[10px] uppercase"
        style={{ background: T.header, borderColor: T.borderStrong, color: T.secondary, letterSpacing: "0.08em" }}
      >
        Leaderboard Challenge · GT3 · global
      </div>
      <ul className="text-[11px]">
        {LC_ROWS.map((r, i) => (
          <li
            key={r.rank}
            className="grid grid-cols-[3rem_1fr_auto] items-center gap-2 py-[4px] pl-[13px] pr-[10px]"
            style={{
              borderTop: i === 3 ? `1px dashed ${T.borderStrong}` : `1px solid ${T.borderSoft}`,
              background: r.player ? "color-mix(in srgb, #22d3ee 16%, transparent)" : undefined,
              boxShadow: r.player ? `inset 4px 0 0 ${T.cyan}` : undefined,
            }}
          >
            <span className="font-display font-bold" style={{ color: r.player ? T.cyan : T.secondary }}>
              {r.rank}
            </span>
            <span style={{ color: T.primary, fontWeight: r.player ? 700 : undefined }}>{r.name}</span>
            <span className="font-mono" style={{ color: T.secondary }}>
              {r.lap}
            </span>
          </li>
        ))}
      </ul>
      <div
        className="border-t py-[5px] pl-[13px] pr-[10px] font-mono text-[10px] uppercase"
        style={{ borderColor: T.borderStrong, color: T.gain, letterSpacing: "0.06em" }}
      >
        Beat 1:36.980 by 0.04 → #211
      </div>
    </Panel>
  );
}

type PitRow = { label: string; value: string; tone?: "good" | "warn" | "bad" | "muted" };
const PIT_GROUPS: { title: string; rows: PitRow[] }[] = [
  {
    title: "Pit window",
    rows: [
      { label: "WINDOW", value: "OPEN · CLOSES L18", tone: "good" },
      { label: "MANDATORY", value: "1 STOP", tone: "warn" },
      { label: "PIT LANE", value: "60 KM/H · LIMITER OFF" },
      { label: "MIN STOP", value: "32 s" },
      { label: "PENALTY", value: "NONE", tone: "muted" },
    ],
  },
  {
    title: "Pit service",
    rows: [
      { label: "FUEL", value: "YES", tone: "good" },
      { label: "FRONTS", value: "YES", tone: "good" },
      { label: "REARS", value: "NO", tone: "muted" },
      { label: "FRONT WING", value: "YES · AERO 14%", tone: "warn" },
      { label: "SUSPENSION", value: "NO", tone: "muted" },
    ],
  },
  {
    title: "This stop",
    rows: [{ label: "STATUS", value: "BOX THIS LAP", tone: "warn" }],
  },
];
const PIT_TONE = { good: T.gain, warn: T.warn, bad: T.loss, muted: T.muted } as const;

/** The RaceRoom Pit panel: it reads the pit menu, and comes up by itself in the pit lane. */
export function R3ePitMock({ className }: { className?: string }) {
  return (
    <Panel title="RaceRoom Pit" meta="BOOKED" className={className}>
      <div className="space-y-2">
        {PIT_GROUPS.map((g) => (
          <div key={g.title}>
            <p className="mb-1 font-display text-[9px] font-bold uppercase" style={{ color: T.muted, letterSpacing: "0.14em" }}>
              {g.title}
            </p>
            <ul>
              {g.rows.map((r) => (
                <li
                  key={r.label}
                  className="flex items-center justify-between gap-3 py-[3px] font-mono text-[11px]"
                  style={{ borderBottom: `1px solid ${T.borderSoft}` }}
                >
                  <span style={{ color: T.secondary }}>{r.label}</span>
                  <span style={{ color: r.tone ? PIT_TONE[r.tone] : T.primary }}>{r.value}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Panel>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   THE APP'S TABS, IN RACEROOM MODE
   ──────────────────────────────────────────────────────────────────────────── */

const LEAGUE = [
  { pos: 1, name: "M. Lindqvist", lap: "1:35.412", gap: "", trace: true },
  { pos: 2, name: "You", lap: "1:35.906", gap: "+0.494", me: true, trace: true },
  { pos: 3, name: "J. Okonkwo", lap: "1:36.140", gap: "+0.728", trace: true },
  { pos: 4, name: "P. Novak", lap: "1:36.577", gap: "+1.165", trace: false },
];

/** The RaceRoom Leaderboard tab: the league's best clean laps, one board per layout and class. */
export function R3eLeagueBoardMock({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-card border border-line bg-base/80 shadow-card", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface/50 px-4 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">
          Apex AIO · <span className="text-ink">Leaderboard · RaceRoom</span>
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Zandvoort GP · GT3</span>
      </div>
      <ul className="divide-y divide-line px-2 py-1">
        {LEAGUE.map((r) => (
          <li
            key={r.pos}
            className={cn("grid grid-cols-[1.5rem_1fr_auto_auto] items-baseline gap-3 px-2 py-2", r.me && "bg-cyan/[0.07]")}
          >
            <span className="font-mono text-xs text-subtle">{r.pos}</span>
            <span className={cn("text-[13px]", r.me ? "font-bold text-cyan" : "text-ink")}>{r.name}</span>
            <span className="font-mono text-[13px] text-ink">
              {r.lap}
              {r.gap && <span className="ml-2 text-[11px] text-subtle">{r.gap}</span>}
            </span>
            <span
              className={cn(
                "rounded border px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider",
                r.trace && !r.me ? "border-cyan/40 text-cyan" : "invisible border-transparent",
              )}
            >
              Compare
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const RESULT = [
  { pos: 1, grid: 2, name: "M. Lindqvist", inc: 0, rtg: "+21", rep: "+1.2" },
  { pos: 2, grid: 1, name: "D. Ferreira", inc: 2, rtg: "+4", rep: "+0.4" },
  { pos: 3, grid: 6, name: "You", inc: 4, rtg: "+16", rep: "+0.6", me: true },
  { pos: 4, grid: 3, name: "J. Okonkwo", inc: 9, rtg: "−8", rep: "−1.8" },
];

/** A ranked race in Review, completed from RaceRoom's published result. */
export function R3eRaceReviewMock({ className }: { className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-card border border-line bg-base/80 shadow-card", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface/50 px-4 py-2.5">
        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">
          Apex AIO · <span className="text-ink">Review · Race</span>
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-subtle">Ranked · 14 laps</span>
      </div>
      <div className="grid grid-cols-3 gap-2 p-3">
        {[
          { label: "Finish", value: "P3", note: "from P6 on the grid" },
          { label: "Rating", value: "+16", note: "1847 → 1863" },
          { label: "Incidents", value: "4", note: "1 contact" },
        ].map((t) => (
          <div key={t.label} className="rounded-lg border border-line bg-surface/30 p-2.5">
            <div className="font-display text-[9px] uppercase tracking-widest text-subtle">{t.label}</div>
            <div className="mt-1 font-mono text-lg leading-none text-ink">{t.value}</div>
            <div className="mt-1 text-[10px] text-subtle">{t.note}</div>
          </div>
        ))}
      </div>
      <table className="w-full border-t border-line text-[12px]">
        <thead>
          <tr className="text-left font-display text-[9px] uppercase tracking-widest text-subtle">
            <th className="px-3 py-1.5 font-normal">Pos</th>
            <th className="py-1.5 font-normal">Grid</th>
            <th className="py-1.5 font-normal">Driver</th>
            <th className="py-1.5 text-right font-normal">Inc</th>
            <th className="py-1.5 text-right font-normal">Rating</th>
            <th className="px-3 py-1.5 text-right font-normal">Rep</th>
          </tr>
        </thead>
        <tbody>
          {RESULT.map((r) => (
            <tr key={r.pos} className={cn("border-t border-line/70", r.me && "bg-cyan/[0.07]")}>
              <td className="px-3 py-1.5 font-mono text-ink">{r.pos}</td>
              <td className="py-1.5 font-mono text-subtle">{r.grid}</td>
              <td className={cn("py-1.5", r.me ? "font-bold text-cyan" : "text-ink")}>{r.name}</td>
              <td className="py-1.5 text-right font-mono text-muted">{r.inc}</td>
              <td className={cn("py-1.5 text-right font-mono", r.rtg.startsWith("−") ? "text-flag-red" : "text-success")}>{r.rtg}</td>
              <td className={cn("px-3 py-1.5 text-right font-mono", r.rep.startsWith("−") ? "text-flag-red" : "text-success")}>{r.rep}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
