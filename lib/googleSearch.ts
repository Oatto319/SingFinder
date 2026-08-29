export type WebResult = {
  id: string;
  title: string;
  link: string;
  displayLink: string;
  snippet: string;
};

type CustomSearchResponse = {
  items?: Array<{
    title?: string;
    link?: string;
    displayLink?: string;
    snippet?: string;
  }>;
};

/** Searches the web via Google Custom Search JSON API. No AI involved — plain keyword search. */
export async function searchGoogle(query: string): Promise<WebResult[]> {
  const apiKey = process.env.GOOGLE_SEARCH_API_KEY;
  const engineId = process.env.GOOGLE_SEARCH_ENGINE_ID;
  if (!apiKey || !engineId) {
    throw new Error("GOOGLE_SEARCH_API_KEY or GOOGLE_SEARCH_ENGINE_ID is not configured");
  }

  const url = new URL("https://www.googleapis.com/customsearch/v1");
  url.searchParams.set("key", apiKey);
  url.searchParams.set("cx", engineId);
  url.searchParams.set("q", `${query} เพลง`);
  url.searchParams.set("num", "8");

  const response = await fetch(url.toString());
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Google search failed (${response.status}): ${body}`);
  }

  const data: CustomSearchResponse = await response.json();

  return (data.items ?? [])
    .filter((item) => item.title && item.link)
    .map((item, index) => ({
      id: `${index}-${item.link}`,
      title: item.title!,
      link: item.link!,
      displayLink: item.displayLink ?? "",
      snippet: item.snippet ?? "",
    }));
}
