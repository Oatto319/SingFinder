import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const createSongSchema = z.object({
  title: z.string().min(1),
  artist: z.string().min(1),
  album: z.string().min(1).optional(),
  coverUrl: z.url().optional(),
  releaseYear: z.number().int().optional(),
  lyrics: z.array(z.string().min(1)).min(1),
});

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim();

  const songs = await prisma.song.findMany({
    where: q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { artist: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { title: "asc" },
    take: 50,
  });

  return NextResponse.json({ songs });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const parsed = createSongSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: z.treeifyError(parsed.error) }, { status: 400 });
  }

  const { lyrics, ...songData } = parsed.data;

  const song = await prisma.song.create({
    data: {
      ...songData,
      lyrics: lyrics.map((text, index) => ({ lineNo: index + 1, text })),
    },
  });

  return NextResponse.json({ song }, { status: 201 });
}
