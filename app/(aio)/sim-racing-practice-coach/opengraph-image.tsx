import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "Practice Coach · Apex AIO — Accuracy, habits and an AI coach.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "both",
    headline: "Practice Coach",
    tagline: "Accuracy, habits and an AI coach.",
  });
}
