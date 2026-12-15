import { supabase } from "@/lib/supabase";
import type { Release } from "@/types/release";

interface SupabaseReleaseRow {
  id: string;
  slug: string;
  artist_name: string;
  title: string;
  release_type: "Single" | "EP" | "Album";
  genre?: string | null;
  release_date?: string | null;
  description?: string | null;
  artwork_url?: string | null;
  promotional_headline?: string | null;
  promotional_description?: string | null;
  instagram_caption?: string | null;
  hashtags?: string[] | null;
  spotify_url?: string | null;
  apple_music_url?: string | null;
  youtube_url?: string | null;
  soundcloud_url?: string | null;
  bandcamp_url?: string | null;
}

function mapRowToRelease(row: SupabaseReleaseRow): Release {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    artist_name: row.artist_name,
    release_type: row.release_type,
    genre: row.genre ?? undefined,
    release_date: row.release_date ?? "2026-12-20",
    description: row.description ?? "",
    artwork_url: row.artwork_url || "/releases/banner.jpg",
    venue: row.promotional_headline ?? undefined,
    promotional_headline: row.promotional_headline ?? undefined,
    promotional_description: row.promotional_description ?? undefined,
    instagram_caption: row.instagram_caption ?? undefined,
    hashtags: row.hashtags ?? undefined,
    spotify_url: row.spotify_url ?? undefined,
    apple_music_url: row.apple_music_url ?? undefined,
    youtube_url: row.youtube_url ?? undefined,
    soundcloud_url: row.soundcloud_url ?? undefined,
    bandcamp_url: row.bandcamp_url ?? undefined,
  };
}

export async function fetchPublishedReleasesFromSupabase(): Promise<Release[]> {
  try {
    const { data, error } = await supabase
      .from("releases")
      .select("*")
      .eq("status", "published")
      .order("release_date", { ascending: false });

    if (error || !data) {
      return [];
    }

    return (data as SupabaseReleaseRow[]).map(mapRowToRelease);
  } catch {
    return [];
  }
}

export interface CreateReleaseInput {
  title: string;
  artist_name: string;
  release_type: "Single" | "EP" | "Album";
  genre?: string;
  release_date: string;
  description: string;
  artwork_url: string;
  venue?: string;
  spotify_url?: string;
}

export function slugifyReleaseTitle(title: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${base || "release"}-${Date.now().toString(36).slice(-4)}`;
}

export async function createReleaseInSupabase(
  input: CreateReleaseInput
): Promise<{ release: Release; persistedToSupabase: boolean }> {
  const slug = slugifyReleaseTitle(input.title);
  const localFallback: Release = {
    id: `local-${Date.now()}`,
    slug,
    title: input.title,
    artist_name: input.artist_name,
    release_type: input.release_type,
    genre: input.genre || undefined,
    release_date: input.release_date,
    description: input.description,
    artwork_url: input.artwork_url || "/releases/banner.jpg",
    venue: input.venue || undefined,
    promotional_headline: input.venue || undefined,
    spotify_url: input.spotify_url || undefined,
  };

  try {
    const { data, error } = await supabase
      .from("releases")
      .insert([
        {
          slug,
          title: input.title,
          artist_name: input.artist_name,
          release_type: input.release_type,
          genre: input.genre || null,
          release_date: input.release_date,
          description: input.description,
          artwork_url: input.artwork_url,
          promotional_headline: input.venue || null,
          spotify_url: input.spotify_url || null,
          status: "published",
        },
      ])
      .select()
      .single();

    if (error || !data) {
      return { release: localFallback, persistedToSupabase: false };
    }

    return {
      release: mapRowToRelease(data as SupabaseReleaseRow),
      persistedToSupabase: true,
    };
  } catch {
    return { release: localFallback, persistedToSupabase: false };
  }
}
