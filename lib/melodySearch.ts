import { prisma } from "@/lib/prisma";
import { dtwDistance } from "@/lib/audio/dtw";

const MIN_NOTES = 4;
const MAX_RESULTS = 10;

export type MelodySearchResult = {
  id: string;
  title: string;
  artist: string;
  album: string | null;
  coverUrl: string | null;
  score: number;
};

export async function searchMelody(queryMelody: number[]): Promise<MelodySearchResult[]> {
  if (queryMelody.length < MIN_NOTES) return [];

  const songs = await prisma.song.findMany({
    where: { melody: { isEmpty: false } },
    select: { id: true, title: true, artist: true, album: true, coverUrl: true, melody: true },
  });

  return songs
    .map((song) => ({
      id: song.id,
      title: song.title,
      artist: song.artist,
      album: song.album,
      coverUrl: song.coverUrl,
      distance: dtwDistance(queryMelody, song.melody),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, MAX_RESULTS)
    .map(({ distance, ...song }) => ({ ...song, score: 1 / (1 + distance) }));
}
