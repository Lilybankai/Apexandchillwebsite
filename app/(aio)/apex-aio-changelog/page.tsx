import Link from "next/link";
import { ArrowDown, ArrowUpRight, ChevronDown } from "lucide-react";
import { AioPageHero } from "@/components/aio/AioPageHero";
import { AioRelatedPages } from "@/components/aio/AioRelatedPages";
import { AioTrialCta } from "@/components/aio/AioTrialCta";
import { JsonLd } from "@/components/aio/JsonLd";
import { SectionHeading } from "@/components/aio/SectionHeading";
import {
  ReleaseNotes,
  releaseCounts,
  releaseSummary,
  sectionTone,
} from "@/components/aio/changelog/ReleaseNotes";
import {
  AIO_RELEASES_PAGE_URL,
  getAioChangelog,
  releaseAnchor,
  type AioChangelogRelease,
} from "@/lib/aio-changelog";
import { formatUkDate } from "@/lib/freshness";
import { buildAioBreadcrumbJsonLd, buildAioPageMetadata, buildAioWebPageJsonLd } from "@/lib/aio-seo";
import { cn } from "@/lib/utils";

export const metadata = buildAioPageMetadata("changelog");

/**
 * Re-read the releases hourly, so a new stable release appears without a
 * redeploy. Next.js needs a literal here: keep it in step with
 * AIO_CHANGELOG_TTL_SECONDS in lib/aio-changelog.ts. A failed check keeps the
 * last good list (see that file); it never blanks the page.
 */
export const revalidate = 3600;

/** Releases shown in full. Older ones are listed collapsed, notes one click away. */
const FULL_RELEASES = 10;

/** "7 Dec", for the hero's stat strip. */
const SHORT_DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/London",
});

const GITHUB_LINK =
  "inline-flex items-center gap-1 text-cyan underline decoration-cyan/40 underline-offset-4 hover:decoration-cyan";

/** The newest release, as the hero's "screen": its number, date, gist and counts. */
function LatestRelease({ release }: { release: AioChangelogRelease }) {
  const summary = releaseSummary(release.body);
  const counts = releaseCounts(release.body);
  return (
    <div>
      <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-subtle">
        <time dateTime={release.publishedAt}>{formatUkDate(release.publishedAt)}</time>
      </p>
      <p className="mt-2 font-mono text-5xl font-semibold tabular-nums leading-none text-ink">
        v{release.version}
      </p>
      {summary && <p className="mt-5 line-clamp-4 leading-relaxed text-muted">{summary}</p>}
      {counts.length > 0 && (
        <dl className="mt-6 flex border-y border-line">
          {counts.map(([label, n], i) => (
            <div key={label} className={cn("flex flex-1 flex-col gap-1.5 py-3", i > 0 ? "border-l border-line pl-4" : "pr-4")}>
              <dt className={cn("order-2 font-mono text-[10px] uppercase tracking-[0.2em]", sectionTone(label))}>
                {label}
              </dt>
              <dd className="order-1 font-mono text-2xl font-semibold tabular-nums leading-none text-ink">{n}</dd>
            </div>
          ))}
        </dl>
      )}
      <Link
        href={`#${releaseAnchor(release.version)}`}
        className="mt-6 inline-flex items-center gap-2 font-mono text-sm text-cyan hover:underline"
      >
        Read the notes
        <ArrowDown size={15} aria-hidden />
      </Link>
    </div>
  );
}

/** One release in full: the number and date on a rail, the notes beside it. */
function ReleaseEntry({ release, latest }: { release: AioChangelogRelease; latest: boolean }) {
  const anchor = releaseAnchor(release.version);
  return (
    <article
      id={anchor}
      aria-labelledby={`${anchor}-title`}
      className="grid scroll-mt-aio gap-6 border-b border-line py-12 lg:grid-cols-[13rem_1fr] lg:gap-12"
    >
      <header className="lg:sticky lg:top-40 lg:self-start">
        <h3 id={`${anchor}-title`} className="font-mono text-3xl font-semibold normal-case tabular-nums leading-none text-ink">
          <span className="sr-only">Apex AIO </span>v{release.version}
        </h3>
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[11px] uppercase tracking-[0.2em] text-subtle">
          <time dateTime={release.publishedAt}>{formatUkDate(release.publishedAt)}</time>
          {latest && (
            <span className="inline-flex items-center gap-2 border border-cyan/40 px-2 py-0.5 text-[10px] tracking-[0.24em] text-cyan">
              <span aria-hidden className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-cyan" />
              Latest
            </span>
          )}
        </p>
      </header>
      <ReleaseNotes body={release.body} headingLevel={4} />
    </article>
  );
}

/** An older release: one line, opening to its notes. */
function EarlierRelease({ release }: { release: AioChangelogRelease }) {
  const anchor = releaseAnchor(release.version);
  const summary = releaseSummary(release.body);
  return (
    <details id={anchor} className="group scroll-mt-aio border-b border-line">
      <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 py-4 transition-colors hover:bg-surface/40 sm:grid-cols-[7rem_11rem_1fr_auto] sm:px-2 [&::-webkit-details-marker]:hidden">
        <h3 className="font-mono text-lg font-semibold normal-case tabular-nums text-ink group-hover:text-cyan">
          <span className="sr-only">Apex AIO </span>v{release.version}
        </h3>
        <ChevronDown
          size={16}
          aria-hidden
          className="col-start-2 row-start-1 self-center text-subtle transition-transform group-open:rotate-180 sm:col-start-4"
        />
        <time
          dateTime={release.publishedAt}
          className="col-span-2 font-mono text-[11px] uppercase tracking-[0.2em] text-subtle sm:col-span-1 sm:col-start-2 sm:row-start-1"
        >
          {formatUkDate(release.publishedAt)}
        </time>
        {summary && (
          <span className="col-span-2 line-clamp-2 text-sm text-muted sm:col-span-1 sm:col-start-3 sm:row-start-1 sm:line-clamp-1">
            {summary}
          </span>
        )}
      </summary>
      <div className="pb-10 pt-4 sm:px-2 lg:pl-[18rem]">
        <ReleaseNotes body={release.body} headingLevel={4} />
      </div>
    </details>
  );
}

export default async function ApexAioChangelogPage() {
  const { releases } = await getAioChangelog();
  const latest = releases[0];
  const recent = releases.slice(0, FULL_RELEASES);
  const earlier = releases.slice(FULL_RELEASES);

  return (
    <>
      <JsonLd data={buildAioBreadcrumbJsonLd("changelog")} />
      <JsonLd data={buildAioWebPageJsonLd("changelog")} />

      <AioPageHero
        kicker="Apex AIO · Changelog · Stable releases"
        title={
          <>
            Apex AIO <span className="text-gradient">Changelog</span>
          </>
        }
        lead={
          <>
            Every stable release of Apex AIO, the all-in-one Le Mans Ultimate app, newest first:
            what was added, what changed and what was fixed, in the words of its release notes.
            Installed copies update themselves, so this is what arrives on your PC.
          </>
        }
        stats={
          latest
            ? [
                { value: `v${latest.version}`, label: "Latest stable" },
                { value: SHORT_DATE.format(new Date(latest.publishedAt)), label: "Released" },
                { value: String(releases.length), label: "Releases listed" },
              ]
            : []
        }
        points={["Stable releases only", "Updates install themselves", "New releases listed within the hour"]}
        visual={latest ? <LatestRelease release={latest} /> : undefined}
        visualCaption="Latest stable"
        visualMeta={latest ? `v${latest.version}` : ""}
      />

      {releases.length === 0 ? (
        // GitHub couldn't be read and there was no earlier copy to fall back on.
        <section id="releases" aria-labelledby="releases-heading" className="container-rail scroll-mt-aio py-20">
          <div className="max-w-2xl border border-line bg-base/60">
            <p className="border-b border-line px-5 py-3 font-mono text-[10px] uppercase tracking-[0.24em] text-subtle">
              Release notes
            </p>
            <div className="px-5 py-8">
              <h2
                id="releases-heading"
                className="font-display text-3xl font-bold uppercase leading-[1.05] tracking-wide text-ink"
              >
                Release notes are on GitHub
              </h2>
              <p className="mt-4 text-muted">
                They can&apos;t be loaded here right now. Every release is published with its notes
                and installer on GitHub.
              </p>
              <a href={AIO_RELEASES_PAGE_URL} target="_blank" rel="noopener noreferrer" className={cn(GITHUB_LINK, "mt-6 font-mono text-sm")}>
                Read the release notes on GitHub
                <ArrowUpRight size={15} aria-hidden />
              </a>
            </div>
          </div>
        </section>
      ) : (
        <>
          <section id="releases" aria-labelledby="releases-heading" className="container-rail scroll-mt-aio py-20">
            <SectionHeading
              index="01"
              id="releases-heading"
              label="Release notes"
              title="What's new in Apex AIO"
              lead={`The ${recent.length === 1 ? "latest stable release" : `latest ${recent.length} stable releases`} in full, newest first.`}
            />
            <div className="border-t border-line">
              {recent.map((release, i) => (
                <ReleaseEntry key={release.tag} release={release} latest={i === 0} />
              ))}
            </div>
          </section>

          {earlier.length > 0 && (
            <section
              id="earlier"
              aria-labelledby="earlier-heading"
              className="scroll-mt-aio border-y border-line bg-surface/30 py-20"
            >
              <div className="container-rail">
                <SectionHeading
                  index="02"
                  id="earlier-heading"
                  label={`Earlier · ${earlier.length}`}
                  title="Earlier releases"
                  lead="Every stable release before those, oldest at the bottom. Open one for its notes."
                />
                <div className="border-t border-line">
                  {earlier.map((release) => (
                    <EarlierRelease key={release.tag} release={release} />
                  ))}
                </div>
              </div>
            </section>
          )}

          <div className="container-rail pb-4 pt-10">
            <p className="max-w-3xl text-sm text-subtle">
              Every release is also published with its installer on{" "}
              <a href={AIO_RELEASES_PAGE_URL} target="_blank" rel="noopener noreferrer" className={GITHUB_LINK}>
                GitHub
              </a>
              . This page lists the stable ones; betas and maintenance builds with no changes for
              drivers are left out.
            </p>
          </div>
        </>
      )}

      <AioRelatedPages current="changelog" />

      <AioTrialCta body="Everything on this page is in the app you download today, and later updates arrive on their own. The trial includes every feature." />
    </>
  );
}
