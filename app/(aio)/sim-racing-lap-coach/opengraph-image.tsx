import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "Lap Coach · Apex AIO — Where the gap is, and which laps are fair.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "both",
    headline: "Lap Coach",
    tagline: "Where the gap is, and which laps are fair.",
  });
}
