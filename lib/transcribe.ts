import { pipeline } from "@huggingface/transformers";

const MODEL_ID = "Xenova/whisper-base";

let transcriberPromise: ReturnType<typeof pipeline<"automatic-speech-recognition">> | null = null;

function getTranscriber() {
  if (!transcriberPromise) {
    transcriberPromise = pipeline("automatic-speech-recognition", MODEL_ID);
  }
  return transcriberPromise;
}

/** Transcribes mono 16kHz PCM samples to text in a specific language. */
export async function transcribe(
  samples: Float32Array,
  language: string
): Promise<string> {
  const transcriber = await getTranscriber();
  const output = await transcriber(samples, { task: "transcribe", language });
  const result = Array.isArray(output) ? output[0] : output;
  return result.text.trim();
}

export type LanguageTranscript = { language: "thai" | "english"; text: string };

/**
 * transformers.js doesn't implement Whisper's language auto-detection yet
 * (it silently falls back to English for anything unspecified), so instead
 * we transcribe once per supported language and let callers use whichever
 * transcript actually finds a match. Runs sequentially — concurrent calls
 * into the same underlying inference session aren't guaranteed safe.
 */
export async function transcribeMultilingual(
  samples: Float32Array
): Promise<LanguageTranscript[]> {
  const languages: LanguageTranscript["language"][] = ["thai", "english"];
  const results: LanguageTranscript[] = [];

  for (const language of languages) {
    const text = await transcribe(samples, language);
    if (text) results.push({ language, text });
  }

  return results;
}
