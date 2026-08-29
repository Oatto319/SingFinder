import { NextRequest, NextResponse } from "next/server";
import { decodeToPcm, pcmToFloat32 } from "@/lib/audio/decode";
import { transcribeMultilingual } from "@/lib/transcribe";
import { searchGenius, type GeniusResult } from "@/lib/genius";
import { logSearch } from "@/lib/history";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const audio = formData.get("audio");
  const clientId = formData.get("clientId");

  if (!(audio instanceof File)) {
    return NextResponse.json(
      { error: "Missing 'audio' file field" },
      { status: 400 }
    );
  }

  const inputBuffer = Buffer.from(await audio.arrayBuffer());

  let samples: Float32Array;
  try {
    const pcm = await decodeToPcm(inputBuffer);
    samples = pcmToFloat32(pcm);
  } catch (err) {
    console.error("recognize decode failed:", err);
    return NextResponse.json({ error: "Could not process audio" }, { status: 400 });
  }

  const transcripts = await transcribeMultilingual(samples).catch((err) => {
    console.error("transcription failed:", err);
    return [];
  });

  if (transcripts.length === 0) {
    return NextResponse.json(
      { error: "Could not recognize anything, try singing or humming louder" },
      { status: 422 }
    );
  }

  const perLanguageGenius = await Promise.all(
    transcripts.map(({ text }) =>
      searchGenius(text).catch((err) => {
        console.error("genius search failed:", err);
        return [] as GeniusResult[];
      })
    )
  );

  const geniusById = new Map<string, GeniusResult>();
  for (const matches of perLanguageGenius) {
    for (const song of matches) {
      if (!geniusById.has(song.id)) geniusById.set(song.id, song);
    }
  }

  const results = [...geniusById.values()].map((song) => ({
    source: "genius" as const,
    ...song,
  }));

  if (typeof clientId === "string" && clientId) {
    const topMatch = results[0];
    await logSearch({
      clientId,
      transcript: transcripts[0]?.text,
      matchedTitle: topMatch?.title,
      matchedArtist: topMatch?.artist,
      matchSource: topMatch?.source,
    });
  }

  return NextResponse.json({ transcripts, results });
}
