import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "RaceRoom Race Engineer · Apex AIO — Incident points and penalties, on the radio.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "r3e",
    headline: "RaceRoom Race Engineer",
    tagline: "Incident points and penalties, on the radio.",
  });
}
