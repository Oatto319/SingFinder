import { searchGenius } from "@/lib/genius";

export async function searchText(query: string) {
  const genius = await searchGenius(query).catch((err) => {
    console.error("genius search failed:", err);
    return [];
  });

  return genius.map((song) => ({ source: "genius" as const, ...song }));
}
