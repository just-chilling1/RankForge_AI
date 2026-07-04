import { NextResponse } from "next/server";
import { generateSeoMeta } from "@/features/article-workflow/lib/llm";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(req: Request) {
  const blocked = featureApiGuard("article-publish");
  if (blocked) return blocked;

  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { title, body, niche } = await req.json();
    if (!title || !body || !niche) {
      return NextResponse.json({ error: "Title, body, and niche required" }, { status: 400 });
    }

    const meta = await generateSeoMeta(title, body, niche);
    return NextResponse.json({ meta });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to generate SEO meta";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
