import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";
import { isFeatureEnabled } from "@/config/features.config";
import type { Article } from "@/features/article-workflow/lib/types";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export async function GET(req: Request) {
  const blocked = featureApiGuard("article-wizard");
  if (blocked) return blocked;

  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const status = searchParams.get("status");

  if (id) {
    const { data, error } = await supabase
      .from("articles")
      .select("*")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json({ article: data });
  }

  let query = supabase
    .from("articles")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (status === "draft" || status === "published") {
    query = query.eq("status", status);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ articles: data ?? [] });
}

export async function POST(req: Request) {
  const blocked = featureApiGuard("article-wizard");
  if (blocked) return blocked;

  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { title, body: articleBody, niche, affiliate_url, seo_meta, hero_image_url, social_image_url } = body;

  const { data, error } = await supabase
    .from("articles")
    .insert([
      {
        user_id: user.id,
        title: title ?? null,
        body: articleBody ?? null,
        niche: niche ?? null,
        affiliate_url: affiliate_url ?? null,
        seo_meta: seo_meta ?? {},
        hero_image_url: hero_image_url ?? null,
        social_image_url: social_image_url ?? null,
        status: "draft",
      },
    ])
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ article: data });
}

export async function PATCH(req: Request) {
  const articleEnabled =
    isFeatureEnabled("article-wizard") ||
    isFeatureEnabled("article-images") ||
    isFeatureEnabled("article-publish");
  if (!articleEnabled) {
    return NextResponse.json({ error: "Feature not enabled" }, { status: 404 });
  }

  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { id, ...updates } = body as Partial<Article> & { id: string };

  if (!id) return NextResponse.json({ error: "Article id required" }, { status: 400 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };

  if (updates.title !== undefined) patch.title = updates.title;
  if (updates.body !== undefined) patch.body = updates.body;
  if (updates.niche !== undefined) patch.niche = updates.niche;
  if (updates.seo_meta !== undefined) patch.seo_meta = updates.seo_meta;
  if (updates.hero_image_url !== undefined) patch.hero_image_url = updates.hero_image_url;
  if (updates.social_image_url !== undefined) patch.social_image_url = updates.social_image_url;
  if (updates.affiliate_url !== undefined) patch.affiliate_url = updates.affiliate_url;
  if (updates.published_url !== undefined) patch.published_url = updates.published_url;

  if (updates.status === "published") {
    patch.status = "published";
    const title = updates.title ?? body.title;
    if (title && !updates.public_slug) {
      patch.public_slug = `${slugify(String(title))}-${id.slice(0, 8)}`;
    }
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    if (patch.public_slug) {
      patch.published_url = `${appUrl}/article/${patch.public_slug}`;
    }
  }

  const { data, error } = await supabase
    .from("articles")
    .update(patch)
    .eq("id", id)
    .eq("user_id", user.id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ article: data });
}

export async function DELETE(req: Request) {
  const blocked = featureApiGuard("portfolio");
  if (blocked) return blocked;

  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Article id required" }, { status: 400 });

  const { error } = await supabase.from("articles").delete().eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
