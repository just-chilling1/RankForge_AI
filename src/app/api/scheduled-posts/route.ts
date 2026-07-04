import { NextResponse } from "next/server";
import { getApiUser } from "@/lib/api-auth";
import { featureApiGuard } from "@/lib/feature-api-guard";

export async function GET(req: Request) {
  const blocked = featureApiGuard("premium-automation");
  if (blocked) return blocked;

  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data, error } = await supabase
    .from("scheduled_posts")
    .select("*, article:articles(id, title, niche)")
    .eq("user_id", user.id)
    .order("scheduled_at", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ scheduled: data ?? [] });
}

export async function POST(req: Request) {
  const blocked = featureApiGuard("premium-automation");
  if (blocked) return blocked;

  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { article_id, scheduled_at } = await req.json();
  if (!article_id || !scheduled_at) {
    return NextResponse.json({ error: "article_id and scheduled_at required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("scheduled_posts")
    .insert([{ user_id: user.id, article_id, scheduled_at }])
    .select("*, article:articles(id, title, niche)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ scheduled: data });
}

export async function DELETE(req: Request) {
  const blocked = featureApiGuard("premium-automation");
  if (blocked) return blocked;

  const { supabase, user } = await getApiUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const { error } = await supabase.from("scheduled_posts").delete().eq("id", id).eq("user_id", user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
