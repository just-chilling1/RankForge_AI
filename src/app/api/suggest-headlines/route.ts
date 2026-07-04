import { NextResponse } from "next/server";
import { suggestHeadlines } from "@/features/article-workflow/lib/llm";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(req: Request) {
  const blocked = featureApiGuard("article-wizard");
  if (blocked) return blocked;

  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { niche, productContext } = await req.json();
    if (!niche) return NextResponse.json({ error: "Niche required" }, { status: 400 });

    const headlines = await suggestHeadlines(niche, productContext);
    return NextResponse.json({ headlines });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to suggest headlines";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
