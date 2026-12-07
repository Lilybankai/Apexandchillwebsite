/**
 * The Apex AIO changelog: every stable release on the public releases repo,
 * newest first, with the notes it was published with.
 *
 * `npm run release` in the app repo publishes each build as a GitHub Release
 * whose body is that version's CHANGELOG entry. This module reads those
 * releases so `/apex-aio-changelog` and the hub's "What's new" line update
 * themselves: a new stable release shows up within the hour, no redeploy.
 *
 * Which releases are shown:
 * - drafts and prereleases (betas) never are;
 * - internal releases never are. The app marks them two ways: a body that is
 *   (or starts with) "Maintenance update — no changes for drivers", and older
 *   ones whose body opens with an `<!-- internal -->` line. Both are hidden
 *   from drivers everywhere else, so they are hidden here too.
 *
 * Why `unstable_cache` and not a cached `fetch`: during a background ISR
 * regeneration Next.js refetches a stale `fetch` entry in the foreground, so a
 * GitHub outage or rate limit at that moment would reach the page as an error,
 * and a page that rendered its fallback would then replace the good copy for
 * the next hour. `unstable_cache` instead returns the last good value when its
 * refresh throws. So: the loader below throws on any failure, the cache keeps
 * serving the last list it stored, and the "notes are on GitHub" fallback is
 * only ever rendered when there has never been a good copy (a cold cache with
 * GitHub down at the same moment). It caches the trimmed list (a few tens of
 * KB), not GitHub's ~1 MB payload, which also keeps well clear of the data
 * cache's 2 MB per-entry limit.
 *
 * @packageDocumentation
 */

import { unstable_cache } from "next/cache";
import { AIO_PRODUCT } from "@/lib/aio";

/** One stable release, as the changelog shows it. */
export type AioChangelogRelease = {
  /** Semver without the leading `v`, e.g. `1.3.20`. */
  version: string;
  /** The git tag, e.g. `v1.3.20`. */
  tag: string;
  /** ISO timestamp the release was published. */
  publishedAt: string;
  /** The release's page on GitHub. */
  url: string;
  /** Release notes, markdown. Rendered by `components/aio/changelog/ReleaseNotes`. */
  body: string;
};

export type AioChangelog =
  | { ok: true; releases: AioChangelogRelease[] }
  | { ok: false; releases: [] };

/**
 * Check GitHub hourly. Each check is one request per 100 releases (two today),
 * well inside the unauthenticated 60-an-hour budget, and shared by every page
 * that reads the changelog.
 */
export const AIO_CHANGELOG_TTL_SECONDS = 3600;

/** Where people can read the notes if GitHub can't be read from here. */
export const AIO_RELEASES_PAGE_URL = `https://github.com/${AIO_PRODUCT.releasesRepo}/releases`;

const RELEASES_API_URL = `https://api.github.com/repos/${AIO_PRODUCT.releasesRepo}/releases?per_page=100`;

/** A runaway `Link` header can't turn one page view into a request storm. */
const MAX_PAGES = 10;

/** Opening words of an internal release's body. Dash variants tolerated. */
const MAINTENANCE_BODY = /^maintenance update\s*[—–-]+\s*no changes for drivers/i;
const INTERNAL_MARKER = /^<!--\s*internal\s*-->/i;

/** The slice of GitHub's release payload this module reads. */
type GitHubRelease = {
  tag_name?: unknown;
  name?: unknown;
  draft?: unknown;
  prerelease?: unknown;
  published_at?: unknown;
  html_url?: unknown;
  body?: unknown;
};

/** True for a release that carries nothing for drivers. */
export function isInternalReleaseBody(body: string): boolean {
  const trimmed = body.trim();
  return MAINTENANCE_BODY.test(trimmed) || INTERNAL_MARKER.test(trimmed);
}

/** `1.3.20` from a name or tag like `v1.3.20`; null if neither looks like a version. */
function versionOf(release: GitHubRelease): string | null {
  for (const raw of [release.name, release.tag_name]) {
    if (typeof raw !== "string") continue;
    const version = raw.trim().replace(/^v/i, "");
    if (/^\d+\.\d+/.test(version)) return version;
  }
  return null;
}

/** The URL in a GitHub `Link` header marked `rel="next"`, if any. */
function nextPageUrl(link: string | null): string | null {
  if (!link) return null;
  for (const part of link.split(",")) {
    const m = /<([^>]+)>\s*;\s*rel="?next"?/.exec(part);
    if (m && m[1].startsWith("https://api.github.com/")) return m[1];
  }
  return null;
}

/**
 * Keep the stable, public releases and shape them for the page. Exported for
 * tests; pure.
 */
export function toChangelog(raw: GitHubRelease[]): AioChangelogRelease[] {
  const releases: AioChangelogRelease[] = [];
  for (const release of raw) {
    if (release.draft !== false || release.prerelease !== false) continue;
    const body = typeof release.body === "string" ? release.body : "";
    if (isInternalReleaseBody(body)) continue;
    const version = versionOf(release);
    const publishedAt = typeof release.published_at === "string" ? release.published_at : null;
    if (!version || !publishedAt || Number.isNaN(Date.parse(publishedAt))) continue;
    const tag = typeof release.tag_name === "string" ? release.tag_name : `v${version}`;
    const url =
      typeof release.html_url === "string" && release.html_url.startsWith("https://github.com/")
        ? release.html_url
        : `${AIO_RELEASES_PAGE_URL}/tag/${encodeURIComponent(tag)}`;
    releases.push({ version, tag, publishedAt, url, body });
  }
  // GitHub lists by creation time; published order is what a changelog means.
  return releases.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

/** Every page of the releases list. Throws on any failure, never returns partial data. */
async function fetchStableReleases(): Promise<AioChangelogRelease[]> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    // GitHub rejects API clients without one. Generic on purpose.
    "User-Agent": "apexandchill-site",
  };
  // Optional: the repo is public, a token only lifts the rate limit.
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  const raw: GitHubRelease[] = [];
  let url: string | null = RELEASES_API_URL;
  for (let page = 0; url && page < MAX_PAGES; page += 1) {
    // `no-store`: unstable_cache around this is the only cache layer.
    const response: Response = await fetch(url, {
      headers,
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      const remaining = response.headers.get("x-ratelimit-remaining");
      throw new Error(
        `GitHub releases responded ${response.status}${remaining === "0" ? " (rate limited)" : ""}`,
      );
    }
    const json: unknown = await response.json();
    if (!Array.isArray(json)) throw new Error("GitHub releases: expected an array");
    raw.push(...(json as GitHubRelease[]));
    url = nextPageUrl(response.headers.get("link"));
  }
  return toChangelog(raw);
}

/**
 * The stable releases, cached for {@link AIO_CHANGELOG_TTL_SECONDS}. Next.js
 * puts the cached function's source in the key and in its "revalidating
 * cache" error log, so it gets a one-line wrapper rather than the loader
 * itself. That also means the key does not follow the loader's code: bump the
 * version part if the cached shape changes.
 */
const loadStableReleases = unstable_cache(async () => fetchStableReleases(), ["aio-changelog", "v1"], {
  revalidate: AIO_CHANGELOG_TTL_SECONDS,
  tags: ["aio-changelog"],
});

/**
 * The changelog. Never throws: `{ ok: false }` means GitHub could not be read
 * and nothing had been cached before, and the caller shows its fallback.
 */
export async function getAioChangelog(): Promise<AioChangelog> {
  try {
    return { ok: true, releases: await loadStableReleases() };
  } catch (error) {
    console.error("[aio-changelog] release notes unavailable:", error);
    return { ok: false, releases: [] };
  }
}

/** The newest stable release with notes, or null if there isn't one to show. */
export async function getLatestAioChangelogRelease(): Promise<AioChangelogRelease | null> {
  const changelog = await getAioChangelog();
  return changelog.releases[0] ?? null;
}

/** `v1.3.20` → `v1-3-20`, the release's anchor on the changelog page. */
export function releaseAnchor(version: string): string {
  return `v${version.replace(/[^0-9A-Za-z]+/g, "-")}`;
}
