import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "LMU Force Feedback · Apex AIO — The Wheel tab, an early alpha.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    headline: "LMU Force Feedback",
    tagline: "The Wheel tab, an early alpha.",
  });
}
