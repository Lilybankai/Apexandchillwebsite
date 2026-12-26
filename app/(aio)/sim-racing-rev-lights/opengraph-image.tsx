import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "Rev Lights & Haptics · Apex AIO — MOZA, Fanatec, shakers and pedals.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "both",
    headline: "Rev Lights & Haptics",
    tagline: "MOZA, Fanatec, shakers and pedals.",
  });
}
