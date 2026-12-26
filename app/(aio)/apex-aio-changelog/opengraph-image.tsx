import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "Apex AIO Changelog — Every update, newest first.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "both",
    headline: "Apex AIO Changelog",
    tagline: "Every update, newest first.",
  });
}
