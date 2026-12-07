"use client";

import { useEffect, useState } from "react";
import { GraduationCap, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { MINI_MFD_ROWS, MINI_MFD_START, VrScene, type MiniMfdState } from "@/components/aio/vr/VrScene";
import {
  VR_LABELS,
  VR_MFD_BINDINGS,
  VR_MFD_HIDE,
  VR_SLIDERS,
  VR_WIDGET_IDS,
  vrDefaultLayout,
  vrDefaults,
  type VrLayout,
  type VrPlacement,
  type VrWidgetId,
} from "@/components/aio/vr/vrData";

/**
 * The VR tab, rebuilt from the `data-view="vr"` markup in the app's
 * `electron/control-panel/index.html` and the `.card--vr` rules in
 * `hub.css`, beside a headset view that follows it.
 *
 * It works the way the tab does, as far as a web page can: the master switch
 * shows and hides everything under it, the widget chips put panels in and
 * take them out, Adjust lists only what is switched on, the sliders and their
 * − / + buttons move the picked panel one centimetre or one degree at a time,
 * and Reset puts it back where the app first puts it. The MFD comes up on the
 * pit-menu buttons and hides itself after the time picked in its card.
 * Nothing talks to a headset.
 *
 * Colours are the control panel's own tokens (`control-panel.css :root`).
 */
const C = {
  bg: "#060a12",
  panel: "#0c111c",
  panel2: "#101724",
  text: "#f4f6fb",
  text2: "#9aa4b8",
  text3: "#66708a",
  line: "#1d2536",
  line2: "#2a3448",
  cyan: "#26bbf4",
  warn: "#ffb020",
  grad: "linear-gradient(120deg, #309be1 0%, #26bbf4 45%, #6a2fd6 100%)",
} as const;

type SliderKey = (typeof VR_SLIDERS)[number]["key"];

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v));
}

export function VrStudio() {
  const [enabled, setEnabled] = useState(true);
  const [layout, setLayout] = useState<VrLayout>(vrDefaultLayout);
  const [adjustId, setAdjustId] = useState<VrWidgetId | null>("speedo");
  const [hideAfter, setHideAfter] = useState<number>(VR_MFD_HIDE[0]);
  const [mfd, setMfd] = useState<MiniMfdState>(MINI_MFD_START);
  /** Seconds left before the headset MFD hides itself; 0 = hidden. */
  const [mfdLeft, setMfdLeft] = useState(0);

  const on = VR_WIDGET_IDS.filter((id) => layout[id].on);
  const picked = adjustId && layout[adjustId].on ? adjustId : (on[0] ?? null);

  // The countdown. The panel stays up while it is the one being placed.
  useEffect(() => {
    if (mfdLeft <= 0) return;
    const t = window.setTimeout(() => setMfdLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [mfdLeft]);

  const setField = (id: VrWidgetId, key: keyof VrPlacement, value: number | boolean) =>
    setLayout((l) => ({ ...l, [id]: { ...l[id], [key]: value } }));

  const toggleWidget = (id: VrWidgetId) => {
    const next = !layout[id].on;
    setField(id, "on", next);
    if (next) setAdjustId(id);
    if (id === "mfd" && next) setMfdLeft(hideAfter);
  };

  const press = (key: "up" | "down" | "inc" | "dec") => {
    if (!layout.mfd.on) return;
    setMfd((m) => {
      if (key === "up") return { ...m, row: (m.row + MINI_MFD_ROWS.length - 1) % MINI_MFD_ROWS.length };
      if (key === "down") return { ...m, row: (m.row + 1) % MINI_MFD_ROWS.length };
      const picks = [...m.picks];
      const max = MINI_MFD_ROWS[m.row].values.length - 1;
      picks[m.row] = clamp(picks[m.row] + (key === "inc" ? 1 : -1), 0, max);
      return { ...m, picks };
    });
    setMfdLeft(hideAfter);
  };

  const mfdHidden = !(picked === "mfd" || mfdLeft > 0);

  const status = enabled ? "In your headset." : "Off.";

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* The headset view */}
      <figure className="min-w-0 lg:sticky lg:top-36 lg:order-2 lg:col-span-6">
        <div className="overflow-hidden border border-line bg-base/80">
          <figcaption className="flex items-center justify-between border-b border-line px-4 py-2 font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">
            <span>Headset view</span>
            <span className={enabled ? "text-cyan" : undefined}>{enabled ? `${on.length} panels` : "VR off"}</span>
          </figcaption>
          <VrScene layout={enabled ? layout : offLayout(layout)} mfd={mfd} hideMfd={mfdHidden} />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">Pit menu buttons</span>
              {(
                [
                  ["up", "▲", "Previous row"],
                  ["down", "▼", "Next row"],
                  ["inc", "+", "Raise selected value"],
                  ["dec", "−", "Lower selected value"],
                ] as const
              ).map(([key, glyph, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => press(key)}
                  disabled={!enabled || !layout.mfd.on}
                  aria-label={label}
                  title={label}
                  className="grid h-7 w-7 place-items-center rounded border border-line bg-surface font-mono text-sm text-ink transition-colors hover:border-cyan disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {glyph}
                </button>
              ))}
            </div>
            <p className="font-mono text-[11px] text-muted" aria-live="polite">
              {!enabled || !layout.mfd.on
                ? "Switch MFD on to try them"
                : picked === "mfd"
                  ? "MFD up while you place it"
                  : mfdLeft > 0
                    ? `MFD hides in ${mfdLeft} s`
                    : "MFD hidden · press a button"}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-subtle">
          An illustration of the view, not a screenshot. The cockpit is drawn for this page; the panels
          go where the app&apos;s own numbers put them.
        </p>
      </figure>

      {/* The tab */}
      <div
        className="min-w-0 overflow-hidden rounded-[10px] border lg:order-1 lg:col-span-6"
        style={{ background: C.bg, borderColor: C.line, color: C.text }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3 px-5 pb-3 pt-5">
          <div className="min-w-0">
            <p className="font-display text-[24px] font-bold uppercase leading-none tracking-[0.03em]">VR headset</p>
            <p className="mt-2 max-w-[48ch] text-[13px]" style={{ color: C.text2 }}>
              Your widgets on panels inside the headset, each one fixed where you put it — the way fpsVR draws
              its panels, from outside the game.
            </p>
          </div>
          <a
            href="#setup"
            className="inline-flex items-center gap-1.5 rounded-[6px] px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] transition-colors hover:text-white"
            style={{ color: C.text2, border: `1px solid ${C.line2}` }}
          >
            <GraduationCap size={14} aria-hidden />
            How it works
          </a>
        </div>

        {/* Headset panels card */}
        <section className="mx-3 mb-3 rounded-[10px] border p-4" style={{ background: C.panel, borderColor: C.line }}>
          <p className="flex items-center gap-2 font-display text-[14px] font-bold uppercase tracking-[0.1em]">
            <VrIcon />
            Headset panels
          </p>
          <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: C.text2 }}>
            Needs <strong style={{ color: C.text }}>SteamVR</strong> — start LMU with the{" "}
            <strong style={{ color: C.text }}>SteamVR</strong> launch option. Positions are measured from your
            head at the last recentre, and recentring in the sim brings the panels with you. Panels always draw
            over the game, hands included, so keep them clear of the wheel or turn their opacity down.
          </p>

          <label className="mt-3 flex cursor-pointer items-center gap-3">
            <span className="relative inline-block">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
              />
              <span
                className="block h-[22px] w-[40px] rounded-full border transition-colors"
                style={
                  enabled
                    ? { background: C.grad, borderColor: "transparent" }
                    : { background: C.panel2, borderColor: C.line2 }
                }
              />
              <span
                className="absolute left-[3px] top-[3px] h-[16px] w-[16px] rounded-full transition-transform peer-focus-visible:ring-2 peer-focus-visible:ring-cyan"
                style={{ background: enabled ? "#fff" : C.text2, transform: enabled ? "translateX(18px)" : undefined }}
              />
            </span>
            <span className="text-[13px]">Show in VR headset</span>
          </label>
          <p className="mt-2 text-[12px]" style={{ color: C.text3 }} aria-live="polite">
            {status}
          </p>

          {enabled && (
            <div className="mt-4 flex flex-col gap-4">
              <div>
                <p className="font-display text-[11px] font-bold uppercase tracking-[0.1em]" style={{ color: C.text2 }}>
                  Widgets in the headset
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {VR_WIDGET_IDS.map((id) => {
                    const checked = layout[id].on;
                    return (
                      <label
                        key={id}
                        className="inline-flex cursor-pointer select-none items-center gap-1.5 rounded-full border px-2.5 py-[4px] text-[12px]"
                        style={
                          checked
                            ? { color: C.text, borderColor: "rgba(38,187,244,0.55)", background: "rgba(38,187,244,0.1)" }
                            : { color: C.text2, borderColor: C.line2 }
                        }
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleWidget(id)}
                          data-vr-widget={id}
                          className="m-0"
                          style={{ accentColor: C.cyan }}
                        />
                        {VR_LABELS[id]}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label htmlFor="vr-mock-adjust" className="font-display text-[11px] font-bold uppercase tracking-[0.1em]" style={{ color: C.text2 }}>
                  Adjust
                </label>
                <select
                  id="vr-mock-adjust"
                  value={picked ?? ""}
                  disabled={!picked}
                  onChange={(e) => setAdjustId(e.target.value as VrWidgetId)}
                  className="min-w-[160px] rounded-[6px] border px-2.5 py-1.5 text-[13px] focus:outline focus:outline-1"
                  style={{ background: C.panel2, borderColor: C.line2, color: C.text, outlineColor: C.cyan }}
                >
                  {on.map((id) => (
                    <option key={id} value={id}>
                      {VR_LABELS[id]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!picked}
                  onClick={() => picked && setLayout((l) => ({ ...l, [picked]: vrDefaults(picked) }))}
                  className="rounded-[6px] border px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.1em] transition-colors hover:text-white disabled:opacity-40"
                  style={{ color: C.text2, borderColor: C.line2 }}
                >
                  Reset this widget
                </button>
              </div>

              {picked && (
                <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {VR_SLIDERS.map((sl) => {
                    const value = Math.round(layout[picked][sl.key as SliderKey] * sl.scale);
                    const set = (shown: number) =>
                      setField(picked, sl.key, clamp(shown, sl.min, sl.max) / sl.scale);
                    const id = `vr-mock-${sl.key}`;
                    return (
                      <div key={sl.key} className="flex min-w-0 flex-col gap-1.5">
                        <label htmlFor={id} className="font-display text-[11px] font-bold uppercase tracking-[0.1em]" style={{ color: C.text2 }}>
                          {sl.label}
                        </label>
                        <div className="flex items-center gap-2">
                          <Nudge label={`${sl.label} down`} onClick={() => set(value - sl.step)}>
                            −
                          </Nudge>
                          <input
                            id={id}
                            type="range"
                            min={sl.min}
                            max={sl.max}
                            step={sl.step}
                            value={value}
                            onChange={(e) => set(Number(e.target.value))}
                            className="min-w-0 flex-1"
                            style={{ accentColor: C.cyan }}
                          />
                          <Nudge label={`${sl.label} up`} onClick={() => set(value + sl.step)}>
                            +
                          </Nudge>
                          <span className="w-[76px] shrink-0 whitespace-nowrap font-mono text-[12px] tabular-nums" style={{ color: C.text2 }}>
                            {value} {sl.unit}
                          </span>
                        </div>
                        {"hint" in sl && (
                          <span className="text-[11.5px]" style={{ color: C.text3 }}>
                            {sl.hint}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

        {/* MFD in the headset card: only while VR is on */}
        {enabled && (
          <section className="mx-3 mb-3 rounded-[10px] border p-4" style={{ background: C.panel, borderColor: C.line }}>
            <p className="flex items-center gap-2 font-display text-[14px] font-bold uppercase tracking-[0.1em]">
              <SlidersHorizontal size={15} aria-hidden style={{ color: C.cyan }} />
              MFD in the headset
            </p>
            <p className="mt-1 text-[12.5px] leading-relaxed" style={{ color: C.text2 }}>
              Switch <strong style={{ color: C.text }}>MFD</strong> on in the list above and the pit menu and
              driving aids get a panel of their own. It hides itself when you are not using it, like the MFD on
              screen with auto-fade on. The pit menu buttons you already use (▲ ▼ + −) bring it back and drive it
              exactly as they do on screen.
            </p>
            {!layout.mfd.on && (
              <p className="mt-2 text-[12px]" style={{ color: C.warn }}>
                The MFD is not switched on in the list above yet.
              </p>
            )}
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <label htmlFor="vr-mock-hide" className="font-display text-[11px] font-bold uppercase tracking-[0.1em]" style={{ color: C.text2 }}>
                Hide after
              </label>
              <select
                id="vr-mock-hide"
                value={hideAfter}
                onChange={(e) => setHideAfter(Number(e.target.value))}
                className="rounded-[6px] border px-2.5 py-1.5 text-[13px]"
                style={{ background: C.panel2, borderColor: C.line2, color: C.text }}
              >
                {VR_MFD_HIDE.map((s) => (
                  <option key={s} value={s}>
                    {s} seconds{s === 3 ? " (same as on screen)" : ""}
                  </option>
                ))}
              </select>
            </div>
            <ul className="mt-3">
              {VR_MFD_BINDINGS.map((label, i) => (
                <li
                  key={label}
                  className={cn("flex items-center gap-2.5 py-[7px]", i > 0 && "border-t")}
                  style={{ borderColor: C.line }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-[12.5px]">{label}</p>
                    <p className="text-[11px]" style={{ color: C.text3 }}>
                      single press
                    </p>
                  </div>
                  <span
                    className="shrink-0 rounded-[6px] border px-2.5 py-1 font-display text-[11px] font-bold tracking-[0.08em]"
                    style={{ background: C.panel2, borderColor: C.line2, color: C.text2 }}
                  >
                    Click to bind
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

/** With the switch off, nothing is in the headset. */
function offLayout(layout: VrLayout): VrLayout {
  return Object.fromEntries(VR_WIDGET_IDS.map((id) => [id, { ...layout[id], on: false }])) as VrLayout;
}

function Nudge({ label, onClick, children }: { label: string; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid h-[26px] w-[26px] shrink-0 place-items-center rounded-[6px] border text-[15px] leading-none transition-colors hover:border-[rgba(38,187,244,0.55)]"
      style={{ background: C.panel2, borderColor: C.line2, color: C.text }}
    >
      {children}
    </button>
  );
}

/** The app's `vr-headset` sprite, redrawn: a visor with two lenses. */
function VrIcon() {
  return (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke={C.cyan} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h13A2.5 2.5 0 0 1 21 8.5v6a2.5 2.5 0 0 1-2.5 2.5h-3.2l-1.8-2.4a1.9 1.9 0 0 0-3 0L8.7 17H5.5A2.5 2.5 0 0 1 3 14.5z" />
      <circle cx="8" cy="11.5" r="1.6" />
      <circle cx="16" cy="11.5" r="1.6" />
    </svg>
  );
}
