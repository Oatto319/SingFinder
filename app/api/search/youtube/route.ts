import { NextRequest, NextResponse } from "next/server";
import { searchYouTube } from "@/lib/youtubeSearch";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();

  if (!q) {
    return NextResponse.json(
      { error: "Missing query parameter 'q'" },
      { status: 400 }
    );
  }

  try {
    const results = await searchYouTube(q);
    return NextResponse.json({ results, error: false });
  } catch (err) {
    console.error("youtube search failed:", err);
    return NextResponse.json({ results: [], error: true });
  }
}
