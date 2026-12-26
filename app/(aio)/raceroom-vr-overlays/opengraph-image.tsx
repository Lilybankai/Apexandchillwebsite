import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "RaceRoom VR Overlays · Apex AIO — Your rating and radar, in the headset.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "r3e",
    headline: "RaceRoom VR Overlays",
    tagline: "Your rating and radar, in the headset.",
  });
}
