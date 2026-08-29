import { identifySong } from "@/lib/identifySong";

export async function searchText(query: string) {
  const candidates = await identifySong(query).catch((err) => {
    console.error("song identification failed:", err);
    return [];
  });

  return candidates.map((song, index) => ({
    source: "gemini" as const,
    id: `${index}-${song.title}-${song.artist}`,
    ...song,
  }));
}
