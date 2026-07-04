import { NextResponse } from "next/server";
import { generateFacebookPosts } from "@/features/article-workflow/lib/llm";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function POST(req: Request) {
  const blocked = featureApiGuard("premium-10x");
  if (blocked) return blocked;

  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { title, body, count = 10 } = await req.json();
    if (!title || !body) {
      return NextResponse.json({ error: "Title and body required" }, { status: 400 });
    }

    const posts = await generateFacebookPosts(title, body, count);
    return NextResponse.json({ posts });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to generate posts";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
