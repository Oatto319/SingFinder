export type GeniusResult = {
  id: string;
  title: string;
  artist: string;
  coverUrl: string | null;
  url: string;
  youtubeSearchUrl: string;
};

type GeniusSearchResponse = {
  response?: {
    hits?: Array<{
      result?: {
        id: number;
        title: string;
        url: string;
        song_art_image_thumbnail_url?: string;
        primary_artist?: { name?: string };
      };
    }>;
  };
};

/** Searches Genius's public song index by title/artist/lyrics text. Returns [] if no token is configured. */
export async function searchGenius(query: string): Promise<GeniusResult[]> {
  const token = process.env.GENIUS_ACCESS_TOKEN;
  if (!token) return [];

  const response = await fetch(
    `https://api.genius.com/search?q=${encodeURIComponent(query)}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!response.ok) {
    throw new Error(`Genius search failed with status ${response.status}`);
  }

  const data: GeniusSearchResponse = await response.json();
  const hits = data.response?.hits ?? [];

  return hits
    .map((hit) => hit.result)
    .filter((result): result is NonNullable<typeof result> => Boolean(result))
    .map((result) => {
      const artist = result.primary_artist?.name ?? "";
      return {
        id: String(result.id),
        title: result.title,
        artist,
        coverUrl: result.song_art_image_thumbnail_url ?? null,
        url: result.url,
        youtubeSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
          `${result.title} ${artist}`.trim()
        )}`,
      };
    });
}
