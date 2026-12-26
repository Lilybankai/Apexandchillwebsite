import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "Training Overlays · Apex AIO — Chase a faster lap with Ghost HUD.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "both",
    headline: "Training Overlays",
    tagline: "Chase a faster lap with Ghost HUD.",
  });
}
