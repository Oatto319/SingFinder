import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { decodeToPcm, pcmToFloat32 } from "@/lib/audio/decode";
import { extractMelody } from "@/lib/audio/melody";
import { dtwDistance } from "@/lib/audio/dtw";

export const runtime = "nodejs";

const MIN_NOTES = 4;
const MAX_RESULTS = 10;

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const audio = formData.get("audio");

  if (!(audio instanceof File)) {
    return NextResponse.json(
      { error: "Missing 'audio' file field" },
      { status: 400 }
    );
  }

  const inputBuffer = Buffer.from(await audio.arrayBuffer());

  let queryMelody: number[];
  try {
    const pcm = await decodeToPcm(inputBuffer);
    queryMelody = extractMelody(pcmToFloat32(pcm));
  } catch (err) {
    console.error("hum decode failed:", err);
    return NextResponse.json({ error: "Could not decode audio" }, { status: 400 });
  }

  if (queryMelody.length < MIN_NOTES) {
    return NextResponse.json(
      { error: "Could not detect a clear melody, try humming louder or longer" },
      { status: 422 }
    );
  }

  const songs = await prisma.song.findMany({
    where: { melody: { isEmpty: false } },
    select: { id: true, title: true, artist: true, album: true, coverUrl: true, melody: true },
  });

  const results = songs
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

  return NextResponse.json({ results });
}
