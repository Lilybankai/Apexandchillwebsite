import {
  renderAioSocialImage,
  SOCIAL_IMAGE_SIZE,
} from "../apex-overlay-system/social-image";

export const alt = "RaceRoom Telemetry · Apex AIO — League boards, race review, every lap.";
export const size = SOCIAL_IMAGE_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderAioSocialImage({
    sim: "r3e",
    headline: "RaceRoom Telemetry",
    tagline: "League boards, race review, every lap.",
  });
}
