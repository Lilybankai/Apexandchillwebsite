import Image from "next/image";
import { VideoEmbed } from "@/components/events/VideoEmbed";
import { PimaxDisclosure, PimaxShopButton } from "@/components/partners/Pimax";
import { PimaxCodeCopy } from "@/components/partners/PimaxCodeCopy";
import { PIMAX } from "@/lib/partners";

/** What changes between the two VR pages: the sim's name and how it starts. */
const SIMS = {
  lmu: { name: "Le Mans Ultimate", short: "LMU", start: "Its SteamVR launch option", widgets: "Every Apex widget" },
  r3e: { name: "RaceRoom", short: "RaceRoom", start: "SteamVR, not the Oculus runtime", widgets: "Every RaceRoom widget" },
} as const;

/**
 * Pimax on the VR pages, LMU's and RaceRoom's: the league's main partner, and
 * the headset each page leads with. Sits straight under the hero, before the
 * numbered sections. `sim` picks the sim's name and how it starts in SteamVR.
 *
 * The media slot shows `PIMAX.vrVideo` once one is set in lib/partners.ts, and
 * the headset until then. A YouTube video loads nothing from YouTube until it
 * is played; a file plays inline with its controls, never by itself.
 */
export function PimaxVrPanel({ sim = "lmu" }: { sim?: keyof typeof SIMS }) {
  const video = PIMAX.vrVideo;
  const s = SIMS[sim];
  const points = [
    ["Runs through", "SteamVR, via Pimax Play"],
    ["In the headset", `${s.widgets}, each its own panel`],
    [`Start ${s.short} with`, s.start],
    ["Partner code", `${PIMAX.code} · ${PIMAX.discount} off`],
  ] as const;
  return (
    <section
      id="pimax"
      aria-labelledby="pimax-vr-heading"
      className="relative scroll-mt-aio overflow-hidden border-b border-line"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-flag-blue/[0.14] via-base to-accent/[0.08]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-flag-blue/20 blur-[120px]"
      />

      <div className="container-rail relative grid gap-12 py-16 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-16 lg:py-20">
        <div>
          <p className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.24em] text-flag-blue">
            <span aria-hidden className="h-1.5 w-1.5 bg-flag-blue" />
            Official VR partner
          </p>
          <Image
            src={PIMAX.images.logoWhite.src}
            width={PIMAX.images.logoWhite.width}
            height={PIMAX.images.logoWhite.height}
            alt={PIMAX.name}
            className="mt-6 h-10 w-auto sm:h-12"
          />
          <h2 id="pimax-vr-heading" className="mt-5 text-4xl font-bold leading-[0.95] text-ink sm:text-5xl">
            Race {s.name} in the {PIMAX.name} {PIMAX.product}
          </h2>
          <div className="mt-5 max-w-xl space-y-4 text-lg leading-relaxed text-muted">
            <p>
              {PIMAX.name} is Apex &amp; Chill&apos;s main partner, and the {PIMAX.product} is the headset we
              recommend for racing in VR. It is compact and high-resolution, which is what you want for reading a panel through
              a lens at speed.
            </p>
            <p>
              Apex AIO&apos;s panels are drawn by SteamVR, and {PIMAX.name} headsets run SteamVR games through
              Pimax Play, so the set-up is the same as below: start {s.short} through SteamVR, switch on VR in
              Apex, and place each panel where your eyes fall on it.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <PimaxShopButton size="lg" />
            <PimaxCodeCopy className="h-14" />
          </div>
          <PimaxDisclosure className="mt-3" />
        </div>

        <div>
          <div className="border border-line bg-base/70">
            <p className="flex items-center justify-between border-b border-line px-4 py-3 font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">
              <span>
                {PIMAX.name} · {PIMAX.product}
              </span>
              <span className="text-flag-blue">{video ? "Video" : "Partner"}</span>
            </p>
            {video && "youtubeId" in video ? (
              <VideoEmbed videoId={video.youtubeId} title={`Apex AIO in ${s.name} in the ${PIMAX.name} ${PIMAX.product}`} />
            ) : video ? (
              <video
                className="aspect-video w-full bg-base object-cover"
                src={video.src}
                poster={video.poster}
                controls
                playsInline
                preload="none"
              />
            ) : (
              <a
                href={PIMAX.href}
                target="_blank"
                rel={PIMAX.rel}
                tabIndex={-1}
                aria-hidden
                className="block px-6 py-10 sm:px-10"
              >
                <Image
                  src={PIMAX.images.lockup.src}
                  width={PIMAX.images.lockup.width}
                  height={PIMAX.images.lockup.height}
                  alt=""
                  sizes="(min-width: 1024px) 600px, 100vw"
                  priority
                  className="h-auto w-full drop-shadow-[0_24px_40px_rgb(0_0_0/0.6)]"
                />
              </a>
            )}
            <dl className="grid border-t border-line sm:grid-cols-2">
              {points.map(([label, value], i) => (
                <div
                  key={label}
                  className={
                    "flex flex-col gap-1 border-line px-4 py-3 " +
                    (i > 0 ? "border-t " : "") +
                    (i === 1 ? "sm:border-t-0 sm:border-l " : "") +
                    (i === 3 ? "sm:border-l " : "")
                  }
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-subtle">{label}</dt>
                  <dd className="text-sm text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
