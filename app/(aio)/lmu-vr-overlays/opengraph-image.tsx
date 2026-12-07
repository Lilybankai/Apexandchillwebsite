import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "LMU VR Overlays · Apex AIO — Your overlays, fixed in the cockpit.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    headline: "LMU VR Overlays",
    tagline: "Your overlays, fixed in the cockpit.",
  });
}
