import type { Metadata } from "next";
import { AIO_PRODUCT, AIO_REVIEWS } from "@/lib/aio";
import { AIO_FALLBACK_RELEASE, type AioRelease } from "@/lib/aio-release";
import { getAioPage, type AioPageKey } from "@/lib/aio-pages";
import { SITE_URL } from "@/lib/site";
import { ORGANIZATION_ID, WEBSITE_ID } from "@/lib/seo";

const HUB = getAioPage("overview");
const PAGE_PATH = HUB.path;
const PAGE_URL = `${SITE_URL}${PAGE_PATH}`;

const TITLE = HUB.title;
const DESCRIPTION = HUB.description;

/** The app's node id, so every Apex AIO page can say it is about the one product. */
export const AIO_SOFTWARE_ID = `${PAGE_URL}#software`;

const ROBOTS: Metadata["robots"] = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

/**
 * Metadata for one of the topic pages in `lib/aio-pages.ts`. Title and
 * description come from the registry so the product bar, sitemap and search
 * result always describe the page the same way.
 */
export function buildAioPageMetadata(key: Exclude<AioPageKey, "overview">): Metadata {
  const page = getAioPage(key);
  return {
    title: { absolute: page.title },
    description: page.description,
    applicationName: AIO_PRODUCT.name,
    category: "Sim racing software",
    creator: "Apex & Chill Racing",
    publisher: "Apex & Chill Racing",
    alternates: { canonical: page.path },
    robots: ROBOTS,
    openGraph: {
      locale: "en_GB",
      type: "website",
      url: page.path,
      siteName: "Apex & Chill Racing",
      title: page.title,
      description: page.description,
    },
    // The image comes from each page's own `opengraph-image.tsx`, which
    // Next.js attaches to both the Open Graph and Twitter cards.
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
    },
  };
}

/** Home → Apex AIO → this page, or Home → Apex AIO for the hub itself. */
export function buildAioBreadcrumbJsonLd(key: AioPageKey) {
  const items = [
    { name: "Home", item: SITE_URL },
    { name: HUB.breadcrumb, item: PAGE_URL },
  ];
  if (key !== "overview") {
    const page = getAioPage(key);
    // A page that sits under another (the RaceRoom feature pages under the
    // RaceRoom page) names it between the hub and itself.
    if (page.parent && page.parent !== "overview") {
      const parent = getAioPage(page.parent);
      items.push({ name: parent.breadcrumb, item: `${SITE_URL}${parent.path}` });
    }
    items.push({ name: page.breadcrumb, item: `${SITE_URL}${page.path}` });
  }
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, i) => ({
      "@type": "ListItem",
      position: i + 1,
      ...entry,
    })),
  };
}

/**
 * The page itself, tied to the product. The hub's main entity is the app; each
 * topic page is `about` it by `@id`, which links the pages together without
 * repeating the offer and rating — review markup belongs only on the page that
 * shows the reviews, and that's the hub.
 */
export function buildAioWebPageJsonLd(key: AioPageKey) {
  const page = getAioPage(key);
  const url = `${SITE_URL}${page.path}`;
  const product = { "@id": AIO_SOFTWARE_ID, name: AIO_PRODUCT.name };
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: "en-GB",
    isPartOf: { "@type": "WebSite", "@id": WEBSITE_ID, name: "Apex & Chill Racing", url: SITE_URL },
    publisher: { "@id": ORGANIZATION_ID, name: "Apex & Chill Racing", url: SITE_URL },
    ...(key === "overview" ? { mainEntity: product } : { about: product }),
  };
}

/**
 * The app as this topic page describes it: the same SoftwareApplication node
 * as the hub's (same `@id`), with the offer, but with the features this page
 * is about and without the rating. Review markup belongs only on the page
 * that shows the reviews, and that's the hub.
 */
export function buildAioTopicSoftwareJsonLd(key: Exclude<AioPageKey, "overview">, featureList: readonly string[]) {
  const page = getAioPage(key);
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": AIO_SOFTWARE_ID,
    name: AIO_PRODUCT.name,
    url: PAGE_URL,
    applicationCategory: "GameApplication",
    applicationSubCategory: "Sim racing telemetry, coaching and race engineer software",
    operatingSystem: "Windows",
    description: page.description,
    featureList: [...featureList],
    mainEntityOfPage: `${SITE_URL}${page.path}`,
    publisher: { "@type": "Organization", "@id": ORGANIZATION_ID, name: "Apex & Chill Racing", url: SITE_URL },
    offers: {
      "@type": "Offer",
      url: PAGE_URL,
      price: AIO_PRODUCT.price.toFixed(2),
      priceCurrency: "GBP",
      availability: "https://schema.org/InStock",
      description: `${AIO_PRODUCT.trialDays}-day free trial, then ${AIO_PRODUCT.priceDisplay} per month`,
    },
  };
}

export const AIO_METADATA: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  applicationName: AIO_PRODUCT.name,
  category: "Sim racing software",
  creator: "Apex & Chill Racing",
  publisher: "Apex & Chill Racing",
  keywords: [
    "LMU overlay",
    "Le Mans Ultimate overlay",
    "LMU race engineer",
    "voice race engineer sim racing",
    "LMU telemetry overlay",
    "LMU OBS overlay",
    "Le Mans Ultimate HUD",
    "LMU VR overlay",
    "Le Mans Ultimate VR HUD",
    "LMU MFD overlay",
    "LMU reference lap times",
    "LMU setup editor",
    "LMU setup optimiser",
    "LMU setups",
    "LMU community setups",
    "free LMU setups",
    "LMU setups with lap times",
    "LMU team engineering pit wall",
    "LMU telemetry analysis",
    "LMU lap comparison",
    "LMU stint review",
    "LMU incident review",
    "LMU replay",
    "LMU race log",
    "Le Mans Ultimate driving coach",
    "Le Mans Ultimate endurance race strategy",
    "LMU track map overlay",
    "LMU track limits overlay",
    "sim racing overlays",
    "rFactor 2 overlay",
    "LMU streaming overlay",
    "LMU pit stop timer",
    "best LMU overlays",
    "RaceRoom overlays",
    "RaceRoom app",
    "RaceRoom race engineer",
    "R3E telemetry app",
    "RaceRoom leaderboard",
    "sim racing training overlay",
    "Ghost HUD",
    "sim racing practice coach",
    "AI driving coach sim racing",
    "sim racing lap comparison",
    "LMU force feedback",
    "MOZA rev lights",
    "Fanatec rev lights",
    "bass shaker software",
    "pedal haptics",
    "Apex AIO",
  ],
  alternates: { canonical: PAGE_PATH },
  robots: ROBOTS,
  openGraph: {
    locale: "en_GB",
    type: "website",
    url: PAGE_PATH,
    siteName: "Apex & Chill Racing",
    title: TITLE,
    description:
      "Overlays, a voice race engineer, coaching, telemetry and rig lights for Le Mans Ultimate and RaceRoom in one Windows app.",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description:
      "Overlays, a voice race engineer, coaching and rig lights for Le Mans Ultimate and RaceRoom. Try Apex AIO free for 7 days.",
  },
};

/**
 * Build the SoftwareApplication structured data.
 *
 * @param release - The installer currently being offered, from
 *   `getLatestAioRelease()`. Defaults to the pinned fallback so callers that
 *   have no live lookup (or run at build time) still emit valid markup.
 */
export function buildAioSoftwareJsonLd(release: AioRelease = AIO_FALLBACK_RELEASE) {
  const ratingCount = AIO_REVIEWS.length;
  const ratingValue =
    AIO_REVIEWS.reduce((total, review) => total + review.rating, 0) / ratingCount;

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "@id": AIO_SOFTWARE_ID,
    name: AIO_PRODUCT.name,
    url: PAGE_URL,
    downloadUrl: release.installerUrl,
    applicationCategory: "GameApplication",
    applicationSubCategory: "Sim racing telemetry and race engineer software",
    operatingSystem: "Windows",
    softwareVersion: release.version,
    description: DESCRIPTION,
    featureList: [
      "20 telemetry overlays for OBS and in-game use",
      "VR headset panels for Le Mans Ultimate through SteamVR, each fixed in the cockpit",
      "Push-to-talk voice race engineer",
      "Live LMU setup editor with intent-based race engineer optimisation",
      "Team engineering pit wall with live strategy and telemetry relay",
      "Team and Solo engineer boards viewable in any browser, on any device",
      "Review: local session and lap telemetry analysis with lap-vs-lap comparison",
      "Per-session report with optimal lap, untapped time, consistency and clean-lap breakdown",
      "Lap traces against distance with a plan-view circuit map and micro-sector deltas",
      "Community setup sharing with verified pace",
      "Publish and download community setups without per-setup fees",
      "LMU MFD controls",
      "3D track maps",
      "Track limits and pit-stop tools",
      "Twitch and YouTube StreamBot",
      "RaceRoom support: overlays with live ranked rating and reputation, race engineer, leaderboards and race review",
      "Training mode with Ghost HUD, a brake cue and corner analysis",
      "Practice coach: corner-by-corner accuracy, AI takeaways, driving habits and live radio cues",
      "Lap coach with Show me and fair-comparison chips on the leaderboards",
      "Rev lights for MOZA and Fanatec wheels and SimHub-compatible light bars (beta)",
      "Bass shakers and pedal haptics from live telemetry (beta)",
      "Le Mans Ultimate force feedback through MyFFB (early alpha)",
    ],
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: "Apex & Chill Racing",
      url: SITE_URL,
    },
    offers: {
      "@type": "Offer",
      url: PAGE_URL,
      price: AIO_PRODUCT.price.toFixed(2),
      priceCurrency: "GBP",
      availability: "https://schema.org/InStock",
      description: `${AIO_PRODUCT.trialDays}-day free trial, then ${AIO_PRODUCT.priceDisplay} per month`,
      priceSpecification: {
        "@type": "UnitPriceSpecification",
        price: AIO_PRODUCT.price.toFixed(2),
        priceCurrency: "GBP",
        billingDuration: "P1M",
      },
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: Number(ratingValue.toFixed(1)),
      ratingCount,
      reviewCount: ratingCount,
      bestRating: 5,
      worstRating: 1,
    },
    review: AIO_REVIEWS.map((review) => ({
      "@type": "Review",
      author: {
        "@type": "Person",
        name: review.author,
      },
      reviewBody: review.body,
      reviewRating: {
        "@type": "Rating",
        ratingValue: review.rating,
        bestRating: 5,
        worstRating: 1,
      },
    })),
  };
}

export const AIO_BREADCRUMB_JSON_LD = buildAioBreadcrumbJsonLd("overview");
