const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";

const TRANSCRIBE_PROMPT =
  "Transcribe the spoken or sung words in this audio verbatim, in their original language (Thai or English). " +
  "Output only the transcription text, with no extra commentary, labels, or quotation marks. " +
  "If there are no discernible words (e.g. wordless humming or silence), output nothing.";

/** Transcribes a WAV audio buffer to text using the Gemini API. */
export async function transcribe(wav: Buffer): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: TRANSCRIBE_PROMPT },
              { inline_data: { mime_type: "audio/wav", data: wav.toString("base64") } },
            ],
          },
        ],
      }),
    }
  );

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Gemini transcription failed (${response.status}): ${body}`);
  }

  const data = await response.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  return text?.trim() ?? "";
}
