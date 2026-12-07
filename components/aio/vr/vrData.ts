/**
 * The VR tab's widgets, copied from the app so the mocks place them the way
 * the app does.
 *
 * Ids, order and first positions are `VR_WIDGETS` in the app's
 * `electron/vr/placement.js`; the names are `VR_LABELS` in
 * `electron/control-panel/control-panel.js`. Positions are metres from the
 * driver's eyes at the last recentre: `distance` ahead, `height` up (negative
 * is below the eye line), `side` to the right (negative is left), `width` the
 * panel's width. Angles are degrees, opacity 0.1–1.
 *
 * KEEP IN SYNC with placement.js: a widget added to the headset there belongs
 * here too, and the page's count follows this list.
 */
export type VrWidgetId =
  | "speedo"
  | "relative"
  | "standings"
  | "delta"
  | "pacedelta"
  | "refpace"
  | "radar"
  | "fuel"
  | "tyres"
  | "trackmap"
  | "pedals"
  | "weather"
  | "racecontrol"
  | "damage"
  | "limits"
  | "mfd";

export type VrPlacement = {
  on: boolean;
  distance: number;
  height: number;
  side: number;
  width: number;
  tilt: number;
  turn: number;
  roll: number;
  opacity: number;
};

type Seed = Pick<VrPlacement, "on" | "distance" | "height" | "side" | "width">;

const SEED: Record<VrWidgetId, Seed> = {
  speedo: { on: true, distance: 0.8, height: -0.32, side: 0, width: 0.5 },
  relative: { on: true, distance: 0.8, height: -0.12, side: 0.42, width: 0.26 },
  standings: { on: false, distance: 0.9, height: 0.05, side: -0.55, width: 0.34 },
  delta: { on: false, distance: 0.8, height: -0.08, side: 0, width: 0.18 },
  pacedelta: { on: false, distance: 0.8, height: 0.08, side: 0, width: 0.2 },
  refpace: { on: false, distance: 0.85, height: 0.1, side: 0.42, width: 0.2 },
  radar: { on: false, distance: 0.8, height: -0.12, side: -0.42, width: 0.2 },
  fuel: { on: false, distance: 0.85, height: 0.1, side: 0.45, width: 0.24 },
  tyres: { on: false, distance: 0.8, height: -0.32, side: 0.42, width: 0.18 },
  trackmap: { on: false, distance: 0.85, height: 0.1, side: -0.45, width: 0.26 },
  pedals: { on: false, distance: 0.8, height: -0.42, side: -0.3, width: 0.2 },
  weather: { on: false, distance: 0.9, height: 0.25, side: 0, width: 0.26 },
  racecontrol: { on: false, distance: 0.85, height: 0.18, side: 0, width: 0.2 },
  damage: { on: false, distance: 0.8, height: -0.32, side: -0.42, width: 0.16 },
  limits: { on: false, distance: 0.85, height: 0.12, side: 0.2, width: 0.2 },
  mfd: { on: false, distance: 0.7, height: -0.15, side: 0.3, width: 0.22 },
};

export const VR_WIDGET_IDS = Object.keys(SEED) as VrWidgetId[];

export const VR_LABELS: Record<VrWidgetId, string> = {
  speedo: "Speedo",
  relative: "Relative",
  standings: "Standings",
  delta: "Delta",
  pacedelta: "Pace delta",
  refpace: "Reference pace",
  radar: "Radar",
  fuel: "Fuel",
  tyres: "Tyres",
  trackmap: "Track map",
  pedals: "Pedals",
  weather: "Weather",
  racecontrol: "Race control",
  damage: "Damage",
  limits: "Track limits",
  mfd: "MFD",
};

/** A widget's placement as the app ships it: every angle 0, fully opaque. */
export function vrDefaults(id: VrWidgetId): VrPlacement {
  return { ...SEED[id], tilt: 0, turn: 0, roll: 0, opacity: 1 };
}

export type VrLayout = Record<VrWidgetId, VrPlacement>;

export function vrDefaultLayout(): VrLayout {
  return Object.fromEntries(VR_WIDGET_IDS.map((id) => [id, vrDefaults(id)])) as VrLayout;
}

/**
 * The tab's sliders: `VR_LIMITS` and `VR_STEP` from placement.js, shown the
 * way index.html shows them (centimetres, whole degrees, percent). `scale`
 * turns the stored value into the shown one.
 */
export const VR_SLIDERS = [
  { key: "distance", label: "Distance", min: 20, max: 300, step: 1, scale: 100, unit: "cm" },
  { key: "height", label: "Height", min: -150, max: 150, step: 1, scale: 100, unit: "cm", hint: "From your eye line — below zero is below it." },
  { key: "side", label: "Left / right", min: -200, max: 200, step: 1, scale: 100, unit: "cm" },
  { key: "width", label: "Size", min: 5, max: 200, step: 1, scale: 100, unit: "cm wide" },
  { key: "tilt", label: "Tilt", min: -180, max: 180, step: 1, scale: 1, unit: "°", hint: "Leans the top edge away from you." },
  { key: "turn", label: "Turn", min: -180, max: 180, step: 1, scale: 1, unit: "°", hint: "Swings the right edge away from you." },
  { key: "roll", label: "Roll", min: -180, max: 180, step: 1, scale: 1, unit: "°" },
  { key: "opacity", label: "Opacity", min: 10, max: 100, step: 5, scale: 100, unit: "%", hint: "Lower it for a panel that has to sit over the wheel." },
] as const satisfies readonly {
  key: Exclude<keyof VrPlacement, "on">;
  label: string;
  min: number;
  max: number;
  step: number;
  scale: number;
  unit: string;
  hint?: string;
}[];

/** "Hide after" in the MFD card: `VR_MFD_HIDE_CHOICES` in placement.js. */
export const VR_MFD_HIDE = [3, 5, 10, 20] as const;

/** The MFD card's binding rows: `VR_BINDING_IDS` and their labels in actions.js. */
export const VR_MFD_BINDINGS = [
  "Show / hide the MFD in the VR headset",
  "Pit menu ▲ (previous row)",
  "Pit menu ▼ (next row)",
  "Pit menu + (raise selected value)",
  "Pit menu − (lower selected value)",
] as const;
