import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "Rev Lights & Haptics (beta) · Apex AIO — MOZA, Fanatec, shakers and pedals.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "both",
    headline: "Rev Lights & Haptics",
    tagline: "In beta: MOZA, Fanatec, shakers and pedals.",
  });
}
