import { NextRequest, NextResponse } from "next/server";
import { searchText } from "@/lib/textSearch";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();

  if (!q) {
    return NextResponse.json(
      { error: "Missing query parameter 'q'" },
      { status: 400 }
    );
  }

  const results = await searchText(q);

  return NextResponse.json({ results });
}
