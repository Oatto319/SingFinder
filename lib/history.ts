import { prisma } from "@/lib/prisma";

type LogSearchEntry = {
  clientId: string;
  transcript?: string;
  matchedTitle?: string;
  matchedArtist?: string;
  matchSource?: string;
  score?: number;
};

/** Records a search attempt for a client's history. Never throws — history is best-effort. */
export async function logSearch(entry: LogSearchEntry): Promise<void> {
  await prisma.searchHistory.create({ data: entry }).catch((err) => {
    console.error("failed to log search history:", err);
  });
}
