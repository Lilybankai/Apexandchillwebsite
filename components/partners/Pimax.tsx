import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, Glasses } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PimaxCodeCopy } from "@/components/partners/PimaxCodeCopy";
import { PIMAX } from "@/lib/partners";
import { cn } from "@/lib/utils";

/** The affiliate link to the Dream Air, as the site's primary button. */
export function PimaxShopButton({
  size = "md",
  label = `Shop the ${PIMAX.product}`,
}: {
  size?: "md" | "lg";
  label?: string;
}) {
  return (
    <Button href={PIMAX.href} target="_blank" rel={PIMAX.rel} size={size}>
      {label}
      <ExternalLink size={16} aria-hidden />
    </Button>
  );
}

/** The one-line affiliate disclosure that sits beside every store link. */
export function PimaxDisclosure({ className }: { className?: string }) {
  return <p className={cn("text-xs text-subtle", className)}>{PIMAX.disclosure}</p>;
}

/**
 * Pimax as the league's main partner: the headset, the code and the store
 * link. Leads the Partners page; `compact` is the home page's version, with
 * the shorter copy and the partnership banner in place of the headset.
 */
export function PimaxFeature({ compact = false }: { compact?: boolean }) {
  const img = compact ? PIMAX.images.partnerBanner : PIMAX.images.lockup;
  return (
    <section
      aria-labelledby={compact ? "pimax-home-heading" : "pimax-heading"}
      className="relative overflow-hidden rounded-card border border-flag-blue/40 shadow-[0_0_48px_-18px_rgb(var(--color-blue)/0.7)]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-flag-blue/15 via-base to-accent/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 -top-20 h-72 w-72 rounded-full bg-flag-blue/20 blur-[100px]"
      />

      <div
        className={cn(
          "relative grid gap-10 p-8 sm:p-12 lg:items-center",
          compact ? "lg:grid-cols-[1fr_1.1fr]" : "lg:grid-cols-[1.1fr_1fr]",
        )}
      >
        <div>
          <span className="inline-flex items-center gap-2 bg-flag-blue/15 px-3 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-flag-blue">
            <Glasses size={14} aria-hidden />
            Main Partner · VR Headsets
          </span>
          <h2
            id={compact ? "pimax-home-heading" : "pimax-heading"}
            className="mt-5 text-4xl font-bold leading-tight text-ink sm:text-5xl"
          >
            <span className="sr-only">{PIMAX.name} </span>
            <Image
              src={PIMAX.images.logoWhite.src}
              width={PIMAX.images.logoWhite.width}
              height={PIMAX.images.logoWhite.height}
              alt=""
              className="mb-3 h-9 w-auto sm:h-11"
            />
            {PIMAX.product}
          </h2>
          <p className="mt-5 max-w-xl text-muted">
            {PIMAX.name} builds PC VR headsets, and the {PIMAX.product} is its compact, high-resolution
            headset. In a sim that clarity is the point: a braking board, a mirror or the gap on your dash,
            read without leaning in.
          </p>
          {!compact && (
            <p className="mt-4 max-w-xl text-muted">
              As Apex &amp; Chill&apos;s <span className="text-ink">main partner</span>, {PIMAX.name} backs the
              league, and the {PIMAX.product} leads the VR side of Apex AIO, our overlay app: every widget on
              its own panel, fixed in the cockpit.
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <PimaxShopButton />
            <PimaxCodeCopy />
          </div>
          <PimaxDisclosure className="mt-3" />

          <Link
            href="/lmu-vr-overlays#pimax"
            className="mt-6 inline-flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wide text-cyan hover:underline"
          >
            Le Mans Ultimate overlays in the {PIMAX.product}
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>

        <a href={PIMAX.href} target="_blank" rel={PIMAX.rel} tabIndex={-1} aria-hidden className="block">
          <Image
            src={img.src}
            width={img.width}
            height={img.height}
            alt=""
            sizes="(min-width: 1024px) 560px, 100vw"
            className="h-auto w-full drop-shadow-[0_24px_40px_rgb(0_0_0/0.6)]"
          />
        </a>
      </div>
    </section>
  );
}
