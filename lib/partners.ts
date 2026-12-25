/**
 * Pimax, the league's main partner: VR headsets, led by the Dream Air.
 *
 * Every place on the site that shows Pimax reads from here: the partners page,
 * the home page strip, the footer and the Apex AIO VR page. Change the link,
 * the code or the discount here and they all follow.
 *
 * The store link is an affiliate link, so every link to it carries
 * rel="sponsored" and sits beside the disclosure in `PIMAX.disclosure`.
 */
export const PIMAX = {
  name: "Pimax",
  product: "Dream Air",
  /** Affiliate link to the Dream Air in the Pimax store. */
  href: "https://store.pimax.com/products/pimax-dream-air?ref=ijktvhxq&utm_campaign=affiliate_promotions&utm_medium=affiliate&utm_source=goaffpro",
  code: "CHILL",
  discount: "2%",
  rel: "sponsored noopener noreferrer",
  disclosure: "Affiliate link: we may earn a commission, at no extra cost to you.",
  images: {
    /** White Pimax logo, for dark backgrounds. 1384×352. */
    logoWhite: { src: "/partners/pimax/pimax-logo-white.png", width: 1384, height: 352 },
    /** Headset beside the "Pimax Dream Air" lockup. 1248×424. */
    lockup: { src: "/partners/pimax/dream-air-lockup.png", width: 1248, height: 424 },
    /** Headset on a "Pimax Dream Air" card. 1116×396. */
    card: { src: "/partners/pimax/dream-air-card.png", width: 1116, height: 396 },
    /** Shield badge with the headset. 880×896. */
    badge: { src: "/partners/pimax/dream-air-badge.png", width: 880, height: 896 },
    /** "Pimax Dream Air × Apex & Chill Racing" banner. 1485×318. */
    partnerBanner: { src: "/partners/pimax/dream-air-apex-chill.png", width: 1485, height: 318 },
    /** "Pimax Dream Air · Use code CHILL" banner. 1656×348. */
    codeBanner: { src: "/partners/pimax/dream-air-code-chill.png", width: 1656, height: 348 },
  },
  /**
   * ── OPERATOR: THE DREAM AIR VIDEO ON THE VR PAGE ───────────────────────────
   * The Pimax panels on /lmu-vr-overlays and /raceroom-vr-overlays show the
   * headset image until a video is set here (the same video on both). Either:
   *   - a YouTube video: { youtubeId: "dQw4w9WgXcQ" } (the part after v= in
   *     its link), played in YouTube's privacy-enhanced player; or
   *   - a file: save it as public/partners/pimax/dream-air.mp4 with a still of
   *     its first frame as dream-air.jpg, then
   *     { src: "/partners/pimax/dream-air.mp4", poster: "/partners/pimax/dream-air.jpg" }
   */
  vrVideo: null as { youtubeId: string } | { src: string; poster: string } | null,
} as const;
