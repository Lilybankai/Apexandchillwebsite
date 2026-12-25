"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  VR_LABELS,
  VR_WIDGET_IDS,
  vrDefaults,
  type VrLayout,
  type VrPlacement,
  type VrWidgetId,
} from "@/components/aio/vr/vrData";

/**
 * A driver's view through the headset: a stylised LMU cockpit, drawn here,
 * with the Apex panels floating in it where the VR tab's numbers put them.
 *
 * It is an illustration, not a screenshot. The cockpit is a few flat shapes;
 * the panels are small rebuilds of the app's widgets in the overlay theme's
 * colours (`overlay/css/theme.css`, the same tokens as OverlayMocks). What is
 * true to the app is the placement: each panel sits by distance, height and
 * side from the driver's eyes, its width follows Size, Tilt / Turn / Roll
 * rotate it from facing you, and every panel is drawn over the cockpit,
 * the wheel and the hands included, because that is what SteamVR does.
 *
 * Laid out on a 1600×900 canvas and scaled as one piece. SVG ids come from
 * useId, so a copy in a hidden hub panel can't break another copy's paint.
 */

const STAGE_W = 1600;
const STAGE_H = 900;

/**
 * The headset's field of view, as tan(half-angle): 1 is 90° across. Only
 * here to turn metres into canvas pixels, so the defaults land where a
 * driver would see them.
 */
const TAN_H = 1;
const TAN_V = (TAN_H * STAGE_H) / STAGE_W;

/** Overlay theme tokens, from `overlay/css/theme.css`. */
const T = {
  panel: "#0c0e18",
  panel2: "#10131f",
  panel3: "#161a29",
  header: "#090a12",
  border: "#232838",
  borderStrong: "#313850",
  primary: "#f4f6fb",
  secondary: "#aeb6c8",
  muted: "#6b7387",
  gain: "#35d07f",
  loss: "#ff5470",
  warn: "#ffb020",
  fastest: "#b06bff",
  cyan: "#22d3ee",
  purple: "#8b5cf6",
  magenta: "#ec4899",
  p2: "#4f8bff",
} as const;

const ACCENT_BAR = `linear-gradient(180deg, ${T.cyan} 0%, ${T.purple} 55%, ${T.magenta} 100%)`;

/** Each widget's drawing size before Size scales it: width × height in canvas px. */
const BASE: Record<VrWidgetId, [number, number]> = {
  speedo: [300, 122],
  relative: [260, 152],
  standings: [260, 206],
  delta: [180, 62],
  pacedelta: [200, 74],
  refpace: [200, 92],
  radar: [150, 150],
  fuel: [230, 120],
  tyres: [180, 128],
  trackmap: [240, 168],
  pedals: [200, 104],
  weather: [240, 88],
  racecontrol: [200, 78],
  damage: [160, 128],
  limits: [200, 98],
  mfd: [230, 272],
};

/* ─── panel chrome ────────────────────────────────────────────────────────── */

function MiniPanel({ title, meta, children }: { title: string; meta?: string; children: ReactNode }) {
  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden rounded-[7px] border"
      style={{ background: T.panel, borderColor: T.border, boxShadow: "0 6px 18px rgba(0,0,0,0.6)" }}
    >
      <span aria-hidden className="absolute inset-y-0 left-0 w-[3px]" style={{ background: ACCENT_BAR }} />
      <div
        className="flex items-center justify-between gap-2 border-b py-[4px] pl-[11px] pr-[8px]"
        style={{ background: T.header, borderColor: T.border }}
      >
        <span
          className="font-display text-[11px] font-bold uppercase leading-none"
          style={{ color: T.primary, letterSpacing: "0.12em" }}
        >
          {title}
        </span>
        {meta && (
          <span className="font-mono text-[10px] leading-none tabular-nums" style={{ color: T.secondary }}>
            {meta}
          </span>
        )}
      </div>
      <div className="min-h-0 flex-1 py-[6px] pl-[11px] pr-[8px]">{children}</div>
    </div>
  );
}

function Label({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <span
      className="font-display text-[9px] font-bold uppercase leading-none"
      style={{ color: T.muted, letterSpacing: "0.1em", ...style }}
    >
      {children}
    </span>
  );
}

const CLASS_COLOUR = { HY: T.loss, P2: T.p2, GT3: T.gain } as const;

function ClassTag({ cls }: { cls: keyof typeof CLASS_COLOUR }) {
  return (
    <span
      className="inline-block w-[26px] rounded-[3px] text-center font-display text-[8px] font-bold leading-[13px]"
      style={{ background: CLASS_COLOUR[cls], color: "#05070b" }}
    >
      {cls}
    </span>
  );
}

/* ─── the widgets, small ──────────────────────────────────────────────────── */

const RELATIVE: { pos: number; num: string; name: string; cls: keyof typeof CLASS_COLOUR; gap: string; me?: boolean }[] = [
  { pos: 4, num: "#38", name: "R. Okafor", cls: "P2", gap: "-2.418" },
  { pos: 9, num: "#92", name: "L. Varga", cls: "GT3", gap: "-0.904" },
  { pos: 10, num: "#27", name: "You", cls: "GT3", gap: "0.000", me: true },
  { pos: 11, num: "#61", name: "M. Lindqvist", cls: "GT3", gap: "+0.612" },
  { pos: 2, num: "#6", name: "J. Moreau", cls: "HY", gap: "+3.207" },
];

const STANDINGS: { pos: number; name: string; cls: keyof typeof CLASS_COLOUR; gap: string; me?: boolean }[] = [
  { pos: 1, name: "A. Brennan", cls: "HY", gap: "Leader" },
  { pos: 2, name: "J. Moreau", cls: "HY", gap: "+4.9" },
  { pos: 3, name: "T. Sato", cls: "HY", gap: "+11.2" },
  { pos: 4, name: "R. Okafor", cls: "P2", gap: "+1 L" },
  { pos: 9, name: "L. Varga", cls: "GT3", gap: "+2 L" },
  { pos: 10, name: "You", cls: "GT3", gap: "+2 L", me: true },
  { pos: 11, name: "M. Lindqvist", cls: "GT3", gap: "+2 L" },
];

/** The MFD rows the mini panel walks with ▲ ▼ and changes with + −. */
export const MINI_MFD_ROWS: { label: string; values: string[]; cat: string }[] = [
  { label: "FUEL:", values: ["44 L", "46 L", "48 L", "50 L", "52 L"], cat: T.gain },
  { label: "VIRTUAL ENERGY:", values: ["58 %", "60 %", "62 %", "64 %", "66 %"], cat: T.gain },
  { label: "TIRES:", values: ["NO CHANGE", "SOFT", "MEDIUM", "HARD", "WET"], cat: T.cyan },
  { label: "F BRAKE DUCT:", values: ["1", "2", "3", "4", "5"], cat: T.warn },
  { label: "REAR WING:", values: ["5", "6", "7", "8", "9"], cat: T.purple },
  { label: "BRAKE BIAS", values: ["55.8%", "56.1%", "56.4%", "56.7%", "57.0%"], cat: T.magenta },
  { label: "TRACTION CONTROL", values: ["2", "3", "4", "5", "6"], cat: T.cyan },
  { label: "ABS", values: ["1", "2", "3", "4", "5"], cat: T.cyan },
];

export type MiniMfdState = { row: number; picks: number[] };

export const MINI_MFD_START: MiniMfdState = { row: 2, picks: MINI_MFD_ROWS.map(() => 2) };

function MiniMfd({ state }: { state: MiniMfdState }) {
  return (
    <MiniPanel title="MFD" meta="LIVE">
      <div className="flex flex-col gap-[3px]">
        {MINI_MFD_ROWS.map((row, i) => {
          const selected = i === state.row;
          return (
            <div
              key={row.label}
              className={cn("flex items-center justify-between gap-2 rounded-r-[4px]", i === 2 || i === 5 ? "mt-[5px]" : "")}
              style={{
                minHeight: 24,
                padding: selected ? "1px 7px 1px 4px" : "1px 7px 1px 8px",
                borderLeft: `${selected ? 7 : 3}px solid ${row.cat}`,
                background: selected
                  ? `color-mix(in srgb, ${row.cat} 55%, transparent)`
                  : `color-mix(in srgb, ${row.cat} 9%, transparent)`,
              }}
            >
              <span
                className="truncate font-display text-[10.5px]"
                style={{ color: selected ? "#fff" : T.secondary }}
              >
                {row.label}
              </span>
              <span className="font-mono text-[12px] font-semibold tabular-nums" style={{ color: selected ? "#fff" : T.primary }}>
                {row.values[state.picks[i]]}
              </span>
            </div>
          );
        })}
      </div>
    </MiniPanel>
  );
}

function MiniWidget({ id, mfd, uid }: { id: VrWidgetId; mfd: MiniMfdState; uid: string }) {
  switch (id) {
    case "speedo":
      return (
        <MiniPanel title="Speedo">
          <div className="flex h-full items-center gap-3">
            <div className="flex flex-col items-center">
              <span className="font-display text-[54px] font-bold leading-none" style={{ color: T.primary }}>
                5
              </span>
              <Label>Gear</Label>
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-[6px]">
              <div className="flex items-baseline gap-1">
                <span className="font-mono text-[30px] font-semibold leading-none tabular-nums" style={{ color: T.primary }}>
                  247
                </span>
                <Label>km/h</Label>
              </div>
              <div className="flex gap-[2px]">
                {Array.from({ length: 14 }, (_, i) => (
                  <span
                    key={i}
                    className="h-[8px] flex-1 rounded-[1px]"
                    style={{ background: i < 7 ? T.gain : i < 10 ? T.warn : i < 11 ? T.loss : T.panel3 }}
                  />
                ))}
              </div>
              <div className="flex gap-[4px]">
                {["TC 4", "ABS 3", "BB 56.4"].map((chip) => (
                  <span
                    key={chip}
                    className="rounded-[3px] border px-[4px] font-mono text-[9px] leading-[13px]"
                    style={{ borderColor: T.borderStrong, color: T.secondary }}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </MiniPanel>
      );
    case "relative":
      return (
        <MiniPanel title="Relative" meta="P10">
          <div className="flex flex-col gap-[2px]">
            {RELATIVE.map((r) => (
              <div
                key={r.num}
                className="grid grid-cols-[18px_30px_28px_1fr_auto] items-center gap-[5px] rounded-[3px] px-[3px] font-mono text-[10.5px] leading-[20px] tabular-nums"
                style={{ background: r.me ? T.panel3 : T.panel2, color: r.me ? T.primary : T.secondary }}
              >
                <span>{r.pos}</span>
                <ClassTag cls={r.cls} />
                <span style={{ color: T.muted }}>{r.num}</span>
                <span className="truncate font-sans">{r.name}</span>
                <span style={{ color: r.me ? T.primary : r.gap.startsWith("-") ? T.loss : T.gain }}>{r.gap}</span>
              </div>
            ))}
          </div>
        </MiniPanel>
      );
    case "standings":
      return (
        <MiniPanel title="Standings" meta="Lap 14 / 31">
          <div className="flex flex-col gap-[2px]">
            {STANDINGS.map((r) => (
              <div
                key={r.pos}
                className="grid grid-cols-[16px_30px_1fr_auto] items-center gap-[5px] rounded-[3px] px-[3px] font-mono text-[10.5px] leading-[20px] tabular-nums"
                style={{ background: r.me ? T.panel3 : T.panel2, color: r.me ? T.primary : T.secondary }}
              >
                <span>{r.pos}</span>
                <ClassTag cls={r.cls} />
                <span className="truncate font-sans">{r.name}</span>
                <span>{r.gap}</span>
              </div>
            ))}
          </div>
        </MiniPanel>
      );
    case "delta":
      return (
        <MiniPanel title="Delta">
          <div className="flex h-full items-center justify-between">
            <span className="font-mono text-[24px] font-semibold leading-none tabular-nums" style={{ color: T.gain }}>
              −0.214
            </span>
            <span className="h-[8px] w-[60px] overflow-hidden rounded-full" style={{ background: T.panel3 }}>
              <span className="block h-full w-[62%]" style={{ background: T.gain }} />
            </span>
          </div>
        </MiniPanel>
      );
    case "pacedelta":
      return (
        <MiniPanel title="Pace delta" meta="Session">
          <div className="flex h-full items-center justify-between gap-2">
            <span className="font-mono text-[22px] font-semibold leading-none tabular-nums" style={{ color: T.loss }}>
              +0.087
            </span>
            <span className="font-mono text-[11px] tabular-nums" style={{ color: T.secondary }}>
              −2 km/h
            </span>
          </div>
        </MiniPanel>
      );
    case "refpace":
      return (
        <MiniPanel title="Ref pace" meta="LMGT3">
          <div className="flex flex-col gap-[6px]">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[22px] font-semibold leading-none tabular-nums" style={{ color: T.primary }}>
                101.6%
              </span>
              <span className="font-display text-[11px] font-bold uppercase" style={{ color: T.cyan, letterSpacing: "0.1em" }}>
                Good
              </span>
            </div>
            <div className="flex gap-[2px]">
              {[T.fastest, T.gain, T.cyan, T.warn, T.loss, T.muted].map((c, i) => (
                <span key={c} className="h-[7px] flex-1 rounded-[1px]" style={{ background: c, opacity: i === 2 ? 1 : 0.35 }} />
              ))}
            </div>
          </div>
        </MiniPanel>
      );
    case "radar":
      return (
        <MiniPanel title="Radar">
          <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
            <line x1="50" y1="0" x2="50" y2="100" stroke={T.border} strokeWidth="1" />
            <line x1="0" y1="50" x2="100" y2="50" stroke={T.border} strokeWidth="1" />
            <rect x="43" y="38" width="14" height="26" rx="3" fill={T.primary} />
            <rect x="62" y="30" width="14" height="26" rx="3" fill={T.warn} />
            <rect x="24" y="72" width="14" height="26" rx="3" fill={T.secondary} opacity="0.6" />
          </svg>
        </MiniPanel>
      );
    case "fuel":
      return (
        <MiniPanel title="Fuel" meta="Stint 2">
          <div className="grid grid-cols-3 gap-[4px]">
            {[
              ["Per lap", "3.41"],
              ["Laps left", "13.8"],
              ["To finish", "+6.2"],
            ].map(([label, value], i) => (
              <div key={label} className="flex flex-col gap-[5px] rounded-[4px] p-[5px]" style={{ background: T.panel2 }}>
                <Label>{label}</Label>
                <span className="font-mono text-[16px] font-semibold leading-none tabular-nums" style={{ color: i === 2 ? T.warn : T.primary }}>
                  {value}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-[6px] font-mono text-[9.5px]" style={{ color: T.secondary }}>
            Pit window: laps 26–29
          </p>
        </MiniPanel>
      );
    case "tyres":
      return (
        <MiniPanel title="Tyres" meta="Medium">
          <div className="grid grid-cols-2 gap-[5px]">
            {[
              ["FL", "86°", T.gain],
              ["FR", "91°", T.warn],
              ["RL", "82°", T.gain],
              ["RR", "84°", T.gain],
            ].map(([corner, temp, c]) => (
              <div key={corner} className="flex items-center justify-between rounded-[4px] px-[6px] py-[5px]" style={{ background: T.panel2, borderLeft: `3px solid ${c}` }}>
                <Label>{corner}</Label>
                <span className="font-mono text-[13px] font-semibold tabular-nums" style={{ color: T.primary }}>
                  {temp}
                </span>
              </div>
            ))}
          </div>
        </MiniPanel>
      );
    case "trackmap":
      return (
        <MiniPanel title="Track map">
          <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
            <defs>
              <linearGradient id={`${uid}-tm`} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor={T.cyan} />
                <stop offset="1" stopColor={T.magenta} />
              </linearGradient>
            </defs>
            <path
              d="M24 92 C10 70 24 40 54 34 L120 20 C150 14 176 26 182 50 C188 74 170 96 140 98 L96 100 C80 101 70 92 58 96 C44 101 32 102 24 92 Z"
              fill="none"
              stroke={`url(#${uid}-tm)`}
              strokeWidth="7"
              strokeLinejoin="round"
            />
            <circle cx="54" cy="34" r="4" fill={T.loss} />
            <circle cx="150" cy="18" r="4" fill={T.p2} />
            <circle cx="182" cy="56" r="4" fill={T.gain} />
            <circle cx="104" cy="100" r="6" fill={T.primary} stroke="#05070b" strokeWidth="2" />
          </svg>
        </MiniPanel>
      );
    case "pedals":
      return (
        <MiniPanel title="Pedals">
          <div className="flex h-full items-end gap-[8px]">
            {[
              ["Thr", 0.82, T.gain],
              ["Brk", 0.0, T.loss],
              ["Clu", 0.0, T.cyan],
            ].map(([label, v, c]) => (
              <div key={label as string} className="flex h-full flex-1 flex-col items-center gap-[4px]">
                <div className="relative w-full flex-1 overflow-hidden rounded-[3px]" style={{ background: T.panel2 }}>
                  <span className="absolute inset-x-0 bottom-0" style={{ height: `${(v as number) * 100}%`, background: c as string }} />
                </div>
                <Label>{label}</Label>
              </div>
            ))}
          </div>
        </MiniPanel>
      );
    case "weather":
      return (
        <MiniPanel title="Weather" meta="Dry">
          <div className="flex h-full items-center justify-between gap-3">
            <span className="font-mono text-[20px] font-semibold tabular-nums" style={{ color: T.primary }}>
              19°
            </span>
            <span className="font-mono text-[10px] leading-snug" style={{ color: T.secondary }}>
              Track 27°
              <br />
              Rain in 20 min: 10%
            </span>
          </div>
        </MiniPanel>
      );
    case "racecontrol":
      return (
        <MiniPanel title="Race control">
          <div className="flex h-full items-center gap-[8px]">
            <span className="h-[22px] w-[30px] rounded-[3px]" style={{ background: T.warn }} />
            <span className="font-display text-[13px] font-bold uppercase" style={{ color: T.warn, letterSpacing: "0.08em" }}>
              Yellow · S2
            </span>
          </div>
        </MiniPanel>
      );
    case "damage":
      return (
        <MiniPanel title="Damage">
          <svg viewBox="0 0 60 80" className="mx-auto h-full" aria-hidden>
            <rect x="14" y="6" width="32" height="68" rx="10" fill={T.panel2} stroke={T.borderStrong} />
            <rect x="16" y="8" width="28" height="14" rx="6" fill={T.warn} opacity="0.8" />
            <rect x="16" y="58" width="28" height="14" rx="6" fill={T.gain} opacity="0.5" />
          </svg>
        </MiniPanel>
      );
    case "limits":
      return (
        <MiniPanel title="Track limits">
          <div className="flex h-full items-center justify-between">
            <span className="font-mono text-[30px] font-semibold leading-none tabular-nums" style={{ color: T.warn }}>
              1.75
            </span>
            <Label style={{ textAlign: "right" }}>
              Points
              <br />
              left
            </Label>
          </div>
        </MiniPanel>
      );
    case "mfd":
      return <MiniMfd state={mfd} />;
  }
}

/* ─── the scene ───────────────────────────────────────────────────────────── */

/** Where a panel lands on the canvas: its centre, and its width in px. */
function project(p: VrPlacement) {
  const d = Math.max(p.distance, 0.05);
  return {
    x: STAGE_W / 2 + (p.side / d / TAN_H) * (STAGE_W / 2),
    y: STAGE_H / 2 - (p.height / d / TAN_V) * (STAGE_H / 2),
    w: (p.width / d / TAN_H) * (STAGE_W / 2),
  };
}

function Cockpit({ uid }: { uid: string }) {
  return (
    <svg viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#070b16" />
          <stop offset="0.48" stopColor="#1c2a44" />
          <stop offset="0.5" stopColor="#2a3a52" />
        </linearGradient>
        <linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#101a16" />
          <stop offset="1" stopColor="#060a08" />
        </linearGradient>
        <linearGradient id={`${uid}-road`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a404c" />
          <stop offset="1" stopColor="#15181e" />
        </linearGradient>
      </defs>

      {/* World */}
      <rect width={STAGE_W} height="440" fill={`url(#${uid}-sky)`} />
      <rect y="430" width={STAGE_W} height="470" fill={`url(#${uid}-ground)`} />
      <path d="M0 436 L180 418 L330 428 L520 410 L700 424 L860 414 L1040 426 L1240 408 L1420 422 L1600 412 L1600 440 L0 440 Z" fill="#0a1018" />
      <path d="M180 900 C470 690 760 520 900 438 L944 438 C1020 520 1250 690 1460 900 Z" fill={`url(#${uid}-road)`} />
      {/* Kerbs, red and white */}
      <path d="M180 900 C470 690 760 520 900 438" fill="none" stroke="#e8ecf2" strokeWidth="16" />
      <path d="M180 900 C470 690 760 520 900 438" fill="none" stroke="#d6283e" strokeWidth="16" strokeDasharray="34 34" />
      <path d="M1460 900 C1250 690 1020 520 944 438" fill="none" stroke="#c9d0da" strokeWidth="5" opacity="0.7" />
      {/* A car ahead */}
      <g transform="translate(906 474)">
        <rect x="-34" y="-12" width="68" height="22" rx="6" fill="#0d1118" />
        <rect x="-34" y="-12" width="68" height="5" rx="2" fill={T.gain} opacity="0.85" />
        <rect x="-30" y="2" width="12" height="4" rx="2" fill="#ff3b4f" />
        <rect x="18" y="2" width="12" height="4" rx="2" fill="#ff3b4f" />
      </g>

      {/* Cockpit: roof, pillars, mirror, dash */}
      <path d="M0 0 H1600 V70 C1200 112 400 112 0 70 Z" fill="#05070b" />
      <path d="M0 52 C120 70 220 86 262 96 L520 640 L0 780 Z" fill="#06080d" />
      <path d="M1600 52 C1480 70 1380 86 1338 96 L1080 640 L1600 780 Z" fill="#06080d" />
      <path d="M262 96 L520 640" stroke="#141a26" strokeWidth="4" />
      <path d="M1338 96 L1080 640" stroke="#141a26" strokeWidth="4" />
      <rect x="680" y="84" width="240" height="46" rx="12" fill="#0b0f17" stroke="#1a2130" strokeWidth="3" />
      <rect x="692" y="94" width="216" height="26" rx="7" fill="#141c2c" />
      <path d="M0 660 C360 590 1240 590 1600 660 V900 H0 Z" fill="#07090e" />
      <path d="M0 660 C360 590 1240 590 1600 660" fill="none" stroke="#161c28" strokeWidth="4" />

      {/* Wheel and hands */}
      <g>
        <path
          d="M560 900 L560 760 C560 712 590 684 640 680 L960 680 C1010 684 1040 712 1040 760 L1040 900"
          fill="none"
          stroke="#0e121a"
          strokeWidth="70"
          strokeLinejoin="round"
        />
        <rect x="690" y="730" width="220" height="110" rx="14" fill="#0b0e15" stroke="#1b2230" strokeWidth="3" />
        <circle cx="720" cy="870" r="13" fill="#1d2433" />
        <circle cx="880" cy="870" r="13" fill="#1d2433" />
        <ellipse cx="566" cy="760" rx="46" ry="62" fill="#1b2029" stroke="#2b3342" strokeWidth="3" />
        <ellipse cx="1034" cy="760" rx="46" ry="62" fill="#1b2029" stroke="#2b3342" strokeWidth="3" />
      </g>
    </svg>
  );
}

/** Scales the 1600×900 canvas to its box. Hidden until measured, so nothing jumps. */
function Stage({ children, className }: { children: ReactNode; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    const measure = (width: number) => setScale(width / STAGE_W);
    measure(el.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => measure(entry.contentRect.width));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className={cn("relative w-full overflow-hidden", className)} style={{ aspectRatio: "16 / 9" }}>
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{
          width: STAGE_W,
          height: STAGE_H,
          transform: `scale(${scale ?? 0.4})`,
          visibility: scale === null ? "hidden" : undefined,
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function VrScene({
  layout,
  mfd = MINI_MFD_START,
  hideMfd = false,
  className,
  label,
}: {
  layout: VrLayout;
  mfd?: MiniMfdState;
  /** The headset MFD hides itself when idle: true while it is hidden. */
  hideMfd?: boolean;
  className?: string;
  /** What the picture shows, for screen readers. */
  label?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const on = VR_WIDGET_IDS.filter((id) => layout[id].on && !(id === "mfd" && hideMfd));
  const names = on.map((id) => VR_LABELS[id]).join(", ");

  return (
    <Stage className={className}>
      <div
        role="img"
        aria-label={label ?? `A driver's view in VR, with ${on.length ? names : "no"} panels in the cockpit`}
        className="relative h-full w-full overflow-hidden bg-[#05070b]"
      >
        <Cockpit uid={uid} />

        {on.map((id) => {
          const p = layout[id];
          const { x, y, w } = project(p);
          const [bw, bh] = BASE[id];
          const s = w / bw;
          return (
            <div
              key={id}
              className="absolute"
              style={{
                left: x,
                top: y,
                width: bw,
                height: bh,
                opacity: p.opacity,
                transform: `translate(-50%, -50%) scale(${s}) perspective(${bw * 2.4}px) rotateX(${p.tilt}deg) rotateY(${p.turn}deg) rotateZ(${p.roll}deg)`,
                transition: "opacity 180ms ease",
              }}
            >
              <MiniWidget id={id} mfd={mfd} uid={uid} />
            </div>
          );
        })}

        {/* The lens: a soft vignette over everything, panels included. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(120% 120% at 50% 48%, transparent 55%, rgba(0,0,0,0.7) 100%)" }}
        />
      </div>
    </Stage>
  );
}

/**
 * The hero and hub picture: the app's two default panels (speedo and
 * relative, where it first puts them) with standings, fuel and delta switched
 * on, also where the app first puts them. The speedo, which ships sitting over
 * the wheel, is faded to show the opacity control doing its job.
 */
const HERO_ON: VrWidgetId[] = ["speedo", "relative", "standings", "fuel", "delta"];

/**
 * RaceRoom's picture swaps the standings and relative, whose class tags are
 * LMU's (HY, P2), for the radar and track map, which RaceRoom draws from
 * every car's real position. Every panel here is one RaceRoom has.
 */
const HERO_ON_R3E: VrWidgetId[] = ["speedo", "radar", "trackmap", "tyres", "delta"];

export function VrCockpitMock({ className, sim = "lmu" }: { className?: string; sim?: "lmu" | "r3e" }) {
  const shown = sim === "r3e" ? HERO_ON_R3E : HERO_ON;
  const layout = Object.fromEntries(
    VR_WIDGET_IDS.map((id) => {
      const d = vrDefaults(id);
      return [id, { ...d, on: shown.includes(id), opacity: id === "speedo" ? 0.85 : 1 }];
    }),
  ) as VrLayout;
  return (
    <VrScene
      layout={layout}
      className={className}
      label={
        sim === "r3e"
          ? "A driver's view in VR: the speedo, radar, track map, tyres and delta as panels floating in the cockpit"
          : "A driver's view in VR: the speedo, relative, standings, fuel and delta as panels floating in an LMU cockpit"
      }
    />
  );
}
