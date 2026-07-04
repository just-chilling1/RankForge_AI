import { NextResponse } from "next/server";
import { scrapeProductContext } from "@/features/article-workflow/lib/llm";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(req: Request) {
  const blocked = featureApiGuard("article-wizard");
  if (blocked) return blocked;

  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { url } = await req.json();
    if (!url) return NextResponse.json({ error: "URL required" }, { status: 400 });

    const context = await scrapeProductContext(url);
    return NextResponse.json({ context });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to scrape URL";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
