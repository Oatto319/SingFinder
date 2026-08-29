const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";

export type SongCandidate = {
  title: string;
  artist: string;
  youtubeSearchUrl: string;
};

function buildPrompt(query: string): string {
  return `You are a music identification assistant. Given the following spoken or sung text (it may be Thai or English, and may be a partial or slightly misheard lyric), identify up to 3 real, existing songs it could plausibly be from, ranked most likely first. Only include songs you are reasonably confident actually exist — never invent or guess a song that doesn't exist. If you don't recognize any real matching song, respond with an empty array.

Text: "${query}"

Respond ONLY with a JSON array, no markdown formatting, no extra text. Example: [{"title": "Song Name", "artist": "Artist Name"}]`;
}

async function callGemini(query: string, useSearchGrounding: boolean): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const body: Record<string, unknown> = {
    contents: [{ parts: [{ text: buildPrompt(query) }] }],
  };
  if (useSearchGrounding) {
    body.tools = [{ google_search: {} }];
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Gemini request failed (${response.status}): ${errBody}`);
  }

  const data = await response.json();
  return data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

function parseCandidates(text: string): Array<{ title: string; artist: string }> {
  const cleaned = text
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "");

  try {
    const parsed = JSON.parse(cleaned);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is { title: string; artist: string } =>
        item && typeof item.title === "string" && typeof item.artist === "string"
    );
  } catch {
    return [];
  }
}

/**
 * Identifies real songs matching a lyric/text query using Gemini, grounded
 * with Google Search when available (falls back to Gemini's own knowledge
 * if the search-grounding quota is exhausted — it's on a much stricter free
 * tier than plain generation).
 */
export async function identifySong(query: string): Promise<SongCandidate[]> {
  let text: string;
  try {
    text = await callGemini(query, true);
  } catch (err) {
    console.warn("grounded song identification failed, falling back to ungrounded:", err);
    text = await callGemini(query, false);
  }

  return parseCandidates(text).map((song) => ({
    title: song.title,
    artist: song.artist,
    youtubeSearchUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(
      `${song.title} ${song.artist}`.trim()
    )}`,
  }));
}
