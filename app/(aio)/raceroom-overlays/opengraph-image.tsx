import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "RaceRoom Overlays · Apex AIO — Rating, reputation and a real track map.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "r3e",
    headline: "RaceRoom Overlays",
    tagline: "Rating, reputation and a real track map.",
  });
}
