import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "RaceRoom App · Apex AIO — Overlays, radio and ranked tools for R3E.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "r3e",
    headline: "RaceRoom App",
    tagline: "Overlays, radio and ranked tools for R3E.",
  });
}
