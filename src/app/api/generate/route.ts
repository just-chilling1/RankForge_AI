import { NextResponse } from "next/server";
import { generateArticle } from "@/features/article-workflow/lib/llm";
import { getApiUser } from "@/lib/api-auth";
import { isFeatureEnabled } from "@/config/features.config";

export async function POST(req: Request) {
  const allowed =
    isFeatureEnabled("article-wizard") || isFeatureEnabled("premium-infinite");
  if (!allowed) {
    return NextResponse.json({ error: "Feature not enabled" }, { status: 404 });
  }

  const { user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { niche, headline, affiliateUrl } = await req.json();
    if (!niche || !headline) {
      return NextResponse.json({ error: "Niche and headline required" }, { status: 400 });
    }

    const body = await generateArticle(niche, headline, affiliateUrl);
    return NextResponse.json({ body });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to generate article";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
