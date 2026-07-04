import { NextResponse } from "next/server";
import { generateImagePrompt } from "@/features/article-workflow/lib/llm";
import { getApiUser } from "@/lib/api-auth";
import { isFeatureEnabled } from "@/config/features.config";

async function callImageApi(prompt: string): Promise<string> {
  const apiKey = process.env.RAPIDAPI_KEY;
  const host = process.env.RAPIDAPI_HOST_IMAGE || "ai-image-generator3.p.rapidapi.com";

  if (!apiKey) {
    throw new Error("Missing RAPIDAPI_KEY for image generation");
  }

  const response = await fetch(`https://${host}/generate`, {
    method: "POST",
    headers: {
      "x-rapidapi-key": apiKey,
      "x-rapidapi-host": host,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt, width: 1024, height: 1024 }),
    signal: AbortSignal.timeout(60000),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Image API error: ${response.status} - ${text.slice(0, 200)}`);
  }

  const data = await response.json();
  const url =
    data.image_url ||
    data.url ||
    data.output?.[0] ||
    data.data?.[0]?.url ||
    data.images?.[0];

  if (!url || typeof url !== "string") {
    throw new Error("Image API returned no URL");
  }

  return url;
}

export async function POST(req: Request) {
  const allowed = isFeatureEnabled("article-images") || isFeatureEnabled("image-forge");
  if (!allowed) {
    return NextResponse.json({ error: "Feature not enabled" }, { status: 404 });
  }

  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { title, niche, variant = "hero", prompt: customPrompt } = await req.json();
    const prompt =
      customPrompt ||
      (title && niche ? await generateImagePrompt(title, niche, variant) : null);

    if (!prompt) {
      return NextResponse.json({ error: "Prompt or title/niche required" }, { status: 400 });
    }

    const imageUrl = await callImageApi(prompt);
    return NextResponse.json({ imageUrl, prompt });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to generate image";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
