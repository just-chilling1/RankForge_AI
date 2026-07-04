import { NextResponse } from "next/server";
import { suggestTags } from "@/features/article-workflow/lib/llm";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(req: Request) {
  const blocked = featureApiGuard("article-publish");
  if (blocked) return blocked;

  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { niche, title } = await req.json();
    if (!niche || !title) {
      return NextResponse.json({ error: "Niche and title required" }, { status: 400 });
    }

    const tags = await suggestTags(niche, title);
    return NextResponse.json({ tags });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to suggest tags";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
