import { NextRequest, NextResponse } from "next/server";
import { searchText } from "@/lib/textSearch";
import { logSearch } from "@/lib/history";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();
  const clientId = request.nextUrl.searchParams.get("clientId");

  if (!q) {
    return NextResponse.json(
      { error: "Missing query parameter 'q'" },
      { status: 400 }
    );
  }

  const results = await searchText(q);

  if (clientId) {
    const topMatch = results[0];
    await logSearch({
      clientId,
      transcript: q,
      matchedTitle: topMatch?.title,
      matchedArtist: topMatch?.artist,
      matchSource: topMatch?.source,
    });
  }

  return NextResponse.json({ results });
}
