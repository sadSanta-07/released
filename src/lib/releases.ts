import { releases } from "@/data/releases";
import type { Release } from "@/types/release";

/**
 * Returns today's local date formatted as YYYY-MM-DD to avoid UTC timezone shifts
 * when comparing against date-only release_date strings.
 */
export function getLocalTodayString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getAllReleases(): Release[] {
  return [...releases].sort((a, b) =>
    b.release_date.localeCompare(a.release_date)
  );
}

export function getReleaseBySlug(slug: string): Release | undefined {
  return releases.find((release) => release.slug === slug);
}

export function isUpcomingRelease(
  release: Release,
  today: string = getLocalTodayString()
): boolean {
  return Boolean(release.release_date && release.release_date >= today);
}

export function getUpcomingReleases(
  today: string = getLocalTodayString()
): Release[] {
  return releases
    .filter((release) => isUpcomingRelease(release, today))
    .sort((a, b) => a.release_date.localeCompare(b.release_date));
}

export function getPastReleases(
  today: string = getLocalTodayString()
): Release[] {
  return releases
    .filter((release) => Boolean(release.release_date && release.release_date < today))
    .sort((a, b) => b.release_date.localeCompare(a.release_date));
}

/**
 * Formats a YYYY-MM-DD string into a clean editorial date like "DEC 26, 2026"
 * without timezone drift.
 */
export function formatReleaseDate(
  dateStr: string,
  style: "short" | "long" = "short"
): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  const year = Number(parts[0]);
  const monthIndex = Number(parts[1]) - 1;
  const day = Number(parts[2]);

  const shortMonths = [
    "JAN",
    "FEB",
    "MAR",
    "APR",
    "MAY",
    "JUN",
    "JUL",
    "AUG",
    "SEP",
    "OCT",
    "NOV",
    "DEC",
  ];
  const longMonths = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  if (monthIndex < 0 || monthIndex > 11 || Number.isNaN(day) || Number.isNaN(year)) {
    return dateStr;
  }

  if (style === "long") {
    return `${longMonths[monthIndex]} ${day}, ${year}`;
  }
  return `${shortMonths[monthIndex]} ${String(day).padStart(2, "0")}, ${year}`;
}

export interface StreamingLink {
  key: "spotify" | "apple" | "youtube" | "soundcloud" | "bandcamp";
  label: string;
  url: string;
}

export function getStreamingLinks(release: Release): StreamingLink[] {
  const candidates: Array<{
    key: StreamingLink["key"];
    label: string;
    url?: string;
  }> = [
    { key: "spotify", label: "Spotify", url: release.spotify_url },
    { key: "apple", label: "Apple Music", url: release.apple_music_url },
    { key: "youtube", label: "YouTube", url: release.youtube_url },
    { key: "soundcloud", label: "SoundCloud", url: release.soundcloud_url },
    { key: "bandcamp", label: "Bandcamp", url: release.bandcamp_url },
  ];

  return candidates.filter(
    (item): item is StreamingLink => Boolean(item.url && item.url.trim().length > 0)
  );
}
