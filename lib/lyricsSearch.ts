import { prisma } from "@/lib/prisma";
import { similarity } from "@/lib/similarity";

const SCORE_THRESHOLD = 0.15;
const MAX_RESULTS = 20;

export type LyricsSearchResult = {
  id: string;
  title: string;
  artist: string;
  album: string | null;
  coverUrl: string | null;
  matchedLine: string;
  score: number;
};

export async function searchLyrics(query: string): Promise<LyricsSearchResult[]> {
  const songs = await prisma.song.findMany({
    select: { id: true, title: true, artist: true, album: true, coverUrl: true, lyrics: true },
  });

  return songs
    .map((song) => {
      let bestLine = "";
      let bestScore = 0;

      for (const line of song.lyrics) {
        const score = similarity(line.text, query);
        if (score > bestScore) {
          bestScore = score;
          bestLine = line.text;
        }
      }

      return {
        id: song.id,
        title: song.title,
        artist: song.artist,
        album: song.album,
        coverUrl: song.coverUrl,
        matchedLine: bestLine,
        score: bestScore,
      };
    })
    .filter((result) => result.score >= SCORE_THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_RESULTS);
}
