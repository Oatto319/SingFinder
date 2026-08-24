import { pipeline } from "@huggingface/transformers";

const MODEL_ID = "Xenova/whisper-base";

let transcriberPromise: ReturnType<typeof pipeline<"automatic-speech-recognition">> | null = null;

function getTranscriber() {
  if (!transcriberPromise) {
    transcriberPromise = pipeline("automatic-speech-recognition", MODEL_ID);
  }
  return transcriberPromise;
}

/** Transcribes mono 16kHz PCM samples to text using a local Whisper model. */
export async function transcribe(samples: Float32Array): Promise<string> {
  const transcriber = await getTranscriber();
  const output = await transcriber(samples, { task: "transcribe" });
  const result = Array.isArray(output) ? output[0] : output;
  return result.text.trim();
}
