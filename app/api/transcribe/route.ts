import { NextRequest, NextResponse } from "next/server";
import { decodeToWav } from "@/lib/audio/decode";
import { transcribe } from "@/lib/transcribe";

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
    const wav = await decodeToWav(inputBuffer);
    transcript = await transcribe(wav);
  } catch (err) {
    console.error("transcription failed:", err);
    return NextResponse.json({ error: "Could not transcribe audio" }, { status: 502 });
  }

  if (!transcript) {
    return NextResponse.json(
      { error: "Could not make out any words, try speaking louder or longer" },
      { status: 422 }
    );
  }

  return NextResponse.json({ transcript });
}
