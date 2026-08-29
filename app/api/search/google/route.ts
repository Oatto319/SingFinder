import { NextRequest, NextResponse } from "next/server";
import { searchGoogle } from "@/lib/googleSearch";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();

  if (!q) {
    return NextResponse.json(
      { error: "Missing query parameter 'q'" },
      { status: 400 }
    );
  }

  try {
    const results = await searchGoogle(q);
    return NextResponse.json({ results, error: false });
  } catch (err) {
    console.error("google search failed:", err);
    return NextResponse.json({ results: [], error: true });
  }
}
