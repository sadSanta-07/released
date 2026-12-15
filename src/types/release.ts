export interface Release {
  id: string;
  slug: string;
  title: string;
  artist_name: string;
  release_type: "Single" | "EP" | "Album";

  genre?: string;
  release_date: string;
  description: string;
  artwork_url: string;
  venue?: string;

  promotional_headline?: string;
  promotional_description?: string;
  instagram_caption?: string;
  hashtags?: string[];

  spotify_url?: string;
  apple_music_url?: string;
  youtube_url?: string;
  soundcloud_url?: string;
  bandcamp_url?: string;
}
