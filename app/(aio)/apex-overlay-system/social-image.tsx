import { ImageResponse } from "next/og";

export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 };
export const SOCIAL_IMAGE_ALT =
  "Apex AIO System — overlays, a voice race engineer, coaching and rig lights for Le Mans Ultimate and RaceRoom";

/**
 * What the card's top line and feature row say for each sim, so a shared
 * RaceRoom page doesn't advertise LMU-only parts (the setup optimiser, the
 * team pit wall). Pass the sims the page covers (its `sims` in
 * lib/aio-pages.ts): "lmu", "r3e", or "both" for the hub, coaching, the rig
 * and the changelog.
 */
const SIM_CARD = {
  lmu: {
    line: "Le Mans Ultimate · rFactor 2 · Windows",
    features: ["20 overlays", "Voice engineer", "Setup optimiser", "Team pit wall"],
  },
  r3e: {
    line: "RaceRoom Racing Experience · Windows",
    features: ["Live rating", "Voice engineer", "Leaderboards", "VR panels"],
  },
  both: {
    line: "Le Mans Ultimate · RaceRoom · Windows",
    features: ["Overlays & VR", "Voice engineer", "Coaching", "Rig lights"],
  },
} as const;

export type AioSocialSim = keyof typeof SIM_CARD;

/**
 * The share card for any Apex AIO page. The hub renders it with its defaults;
 * each topic page passes its own headline so a shared /lmu-setups link reads
 * "LMU Setups", not the product name, and its sim, so the line above and the
 * features below match the page.
 */
export function renderAioSocialImage({
  headline = "Apex AIO System",
  tagline = "Your whole pit wall in one app.",
  sim = "lmu",
}: { headline?: string; tagline?: string; sim?: AioSocialSim } = {}) {
  const card = SIM_CARD[sim];
  return new ImageResponse(
    (
      <div
        style={{
          alignItems: "center",
          background:
            "radial-gradient(circle at 75% 20%, #322260 0%, transparent 36%), linear-gradient(135deg, #08090d 0%, #111324 58%, #08090d 100%)",
          color: "#f5f5f7",
          display: "flex",
          fontFamily: "sans-serif",
          height: "100%",
          justifyContent: "center",
          overflow: "hidden",
          padding: "76px",
          position: "relative",
          width: "100%",
        }}
      >
        <div
          style={{
            border: "1px solid rgba(139, 92, 246, 0.42)",
            display: "flex",
            flexDirection: "column",
            height: "100%",
            justifyContent: "space-between",
            padding: "58px",
            width: "100%",
          }}
        >
          <div
            style={{
              color: "#67e8f9",
              display: "flex",
              fontSize: 24,
              fontWeight: 700,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
            }}
          >
            {card.line}
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                display: "flex",
                fontSize: 78,
                fontWeight: 800,
                letterSpacing: "-0.04em",
                lineHeight: 1,
              }}
            >
              {headline}
            </div>
            <div
              style={{
                color: "#c4b5fd",
                display: "flex",
                fontSize: 34,
                marginTop: 26,
              }}
            >
              {tagline}
            </div>
          </div>

          <div
            style={{
              alignItems: "center",
              display: "flex",
              fontSize: 25,
              gap: 24,
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: 30 }}>
              {card.features.map((feature) => (
                <span key={feature}>{feature}</span>
              ))}
            </div>
            <div
              style={{
                background: "linear-gradient(135deg, #7c3aed, #db2777)",
                display: "flex",
                fontWeight: 700,
                padding: "15px 24px",
              }}
            >
              7 days free
            </div>
          </div>
        </div>
      </div>
    ),
    SOCIAL_IMAGE_SIZE,
  );
}
