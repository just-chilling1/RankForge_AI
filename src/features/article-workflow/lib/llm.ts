export async function callChatGPT(messages: { role: string; content: string }[]) {
  const apiKey = process.env.RAPIDAPI_KEY;
  const host = process.env.RAPIDAPI_HOST || process.env.RAPIDAPI_HOST_CHATGPT || "chatgpt-42.p.rapidapi.com";

  if (!apiKey) {
    throw new Error("Missing RAPIDAPI_KEY");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  const response = await fetch(`https://${host}/gpt4`, {
    method: "POST",
    headers: {
      "x-rapidapi-key": apiKey,
      "x-rapidapi-host": host,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages, web_access: false }),
    signal: controller.signal,
  });

  clearTimeout(timeout);

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`ChatGPT API Error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  const result = data.result || data.choices?.[0]?.message?.content || data.response || null;

  if (!result) {
    throw new Error("Unexpected AI response structure");
  }

  return typeof result === "string" ? result : JSON.stringify(result);
}

function parseJsonArray(raw: string): string[] {
  const cleaned = raw.replace(/```json|```/g, "").trim();
  const parsed = JSON.parse(cleaned);
  if (!Array.isArray(parsed)) throw new Error("Expected JSON array");
  return parsed.map(String);
}

export async function suggestHeadlines(niche: string, productContext?: string): Promise<string[]> {
  const context = productContext
    ? `Product/context from URL: ${productContext.slice(0, 1500)}`
    : "";
  const prompt = `Act as an SEO copywriter. Generate 8 click-worthy, search-friendly article headlines for the niche "${niche}".
${context}
Return ONLY a JSON array of headline strings. No markdown.`;

  const result = await callChatGPT([{ role: "user", content: prompt }]);
  return parseJsonArray(result);
}

export async function generateArticle(
  niche: string,
  headline: string,
  affiliateUrl?: string
): Promise<string> {
  const linkInstruction = affiliateUrl
    ? `Include 2-3 natural affiliate CTAs linking to: ${affiliateUrl}. Use markdown links.`
    : "Include [AFFILIATE_LINK] placeholders where offers should go.";

  const prompt = `Write a complete SEO article for this headline: "${headline}" in the "${niche}" niche.

Requirements:
- 900-1200 words
- Use markdown: ## subheadings, bullet lists where helpful
- Engaging intro, actionable body, strong conclusion
- ${linkInstruction}
- Write for beginners, conversational tone
- Do NOT include the headline as H1 at the top (title is separate)

Return ONLY the article body in markdown.`;

  return callChatGPT([{ role: "user", content: prompt }]);
}

export async function suggestTags(niche: string, title: string): Promise<string[]> {
  const prompt = `Suggest 8 SEO tags for an article titled "${title}" in the "${niche}" niche.
Return ONLY a JSON array of short tag strings.`;

  const result = await callChatGPT([{ role: "user", content: prompt }]);
  return parseJsonArray(result);
}

export async function generateSeoMeta(
  title: string,
  body: string,
  niche: string
): Promise<{ title: string; description: string; tags: string[] }> {
  const prompt = `Create SEO metadata for this article.

Title: ${title}
Niche: ${niche}
Body excerpt: ${body.slice(0, 800)}

Return ONLY JSON: {"title":"...","description":"150-160 char meta description","tags":["tag1","tag2"]}`;

  const result = await callChatGPT([{ role: "user", content: prompt }]);
  const cleaned = result.replace(/```json|```/g, "").trim();
  return JSON.parse(cleaned);
}

export async function generateFacebookPosts(
  title: string,
  body: string,
  count = 10
): Promise<string[]> {
  const prompt = `Create ${count} unique Facebook post variants promoting this article.

Article title: ${title}
Summary: ${body.slice(0, 600)}

Each post: 2-4 sentences, different hook/angle, include curiosity or benefit.
Return ONLY a JSON array of post strings. No numbering prefixes.`;

  const result = await callChatGPT([{ role: "user", content: prompt }]);
  return parseJsonArray(result);
}

export async function scrapeProductContext(url: string): Promise<string> {
  const scraperKey = process.env.SCRAPERAPI_KEY;
  if (!scraperKey) {
    return `Affiliate product at ${url}`;
  }

  const scrapeUrl = `https://api.scraperapi.com?api_key=${scraperKey}&url=${encodeURIComponent(url)}`;
  const response = await fetch(scrapeUrl, { signal: AbortSignal.timeout(20000) });
  if (!response.ok) {
    return `Affiliate product at ${url}`;
  }

  const html = await response.text();
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  return text.slice(0, 2000);
}

export async function generateImagePrompt(title: string, niche: string, variant: "hero" | "social"): Promise<string> {
  const style =
    variant === "hero"
      ? "wide cinematic hero banner, professional blog header"
      : "square social media share image, bold typography space";
  return `Create a ${style} for article "${title}" in ${niche} niche. Modern, clean, no text overlay, high quality marketing visual.`;
}
