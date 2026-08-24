import { NextRequest, NextResponse } from "next/server";
import { decodeToPcm, pcmToFloat32 } from "@/lib/audio/decode";
import { transcribe } from "@/lib/transcribe";
import { searchLyrics } from "@/lib/lyricsSearch";

export const runtime = "nodejs";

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

  let transcript: string;
  try {
    const pcm = await decodeToPcm(inputBuffer);
    transcript = await transcribe(pcmToFloat32(pcm));
  } catch (err) {
    console.error("sing transcription failed:", err);
    return NextResponse.json({ error: "Could not process audio" }, { status: 400 });
  }

  if (!transcript) {
    return NextResponse.json(
      { error: "Could not make out any words, try singing louder or longer" },
      { status: 422 }
    );
  }

  const results = await searchLyrics(transcript);

  return NextResponse.json({ transcript, results });
}
