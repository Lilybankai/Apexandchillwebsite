import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Analytics } from "@/components/analytics/Analytics";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

/*
 * The fonts are self-hosted from app/fonts (see its README) rather than
 * fetched from Google Fonts at build time, so a build never depends on
 * Google's response: one it couldn't parse failed a deploy on 26 Dec 2026.
 */

/** Condensed, mechanical display face for headings and CTAs. */
const oswald = localFont({
  src: "./fonts/Oswald-latin-var.woff2",
  weight: "500 700",
  variable: "--font-display",
  display: "swap",
});

/** Slightly technical grotesque for body copy. */
const barlow = localFont({
  // Barlow ships one file per weight (it isn't a variable font), so only the
  // weights body copy actually uses are loaded; `font-medium` falls back to 400.
  src: [
    { path: "./fonts/Barlow-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Barlow-latin-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Barlow-latin-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
});

/** Mono reserved for numeric "timing-board" data (points, positions, laps). */
const jetbrainsMono = localFont({
  src: "./fonts/JetBrainsMono-latin-var.woff2",
  weight: "400 700",
  variable: "--font-mono",
  display: "swap",
  // Only kickers and timing data use it — don't let it compete with the
  // display/body faces for first paint.
  preload: false,
});

/** Site-wide social share image (1200×630 recommended); lives in /public/brand. */
const OG_IMAGE = {
  url: "/brand/banner.png",
  width: 1200,
  height: 630,
  alt: "Apex & Chill Racing — multi-platform GT7 & Le Mans Ultimate sim racing league",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Apex & Chill Racing — Multi-Platform Sim Racing League",
    template: "%s · Apex & Chill Racing",
  },
  // Kept under ~155 characters so Google shows it without truncating.
  description:
    "Competitive GT7 & Le Mans Ultimate sim racing leagues. Clean racing, live standings, weekly replays and a thriving Discord community.",
  authors: [{ name: SITE_NAME, url: `${SITE_URL}/about` }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  // NOTE: canonical is intentionally set PER PAGE (not here) — a root-layout
  // canonical is inherited by every child route, which would wrongly point them
  // all at "/". Each page declares its own `alternates.canonical`.
  // Favicon/app icon is served from app/icon.png (a crisp square PNG generated
  // from the operator logo) via Next's file-convention — no explicit link needed.
  keywords: [
    "sim racing",
    "GT7 league",
    "Le Mans Ultimate",
    "Gran Turismo 7",
    "racing community",
    "Apex and Chill",
  ],
  openGraph: {
    locale: "en_GB",
    type: "website",
    url: SITE_URL,
    title: "Apex & Chill Racing — Multi-Platform Sim Racing League",
    description:
      "Competitive GT7 & Le Mans Ultimate leagues. Clean racing, live standings, weekly replays and a thriving Discord community.",
    siteName: "Apex & Chill Racing",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Apex & Chill Racing",
    description:
      "Competitive GT7 & Le Mans Ultimate sim racing leagues. Clean racing, real community.",
    images: [OG_IMAGE.url],
  },
};

export const viewport: Viewport = {
  themeColor: "#08090d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en-GB"
      className={`${oswald.variable} ${barlow.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-base font-sans text-ink antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-white"
        >
          Skip to content
        </a>
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
