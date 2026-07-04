import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { brand } from "@/config/brand.config";
import type { Article } from "@/features/article-workflow/lib/types";

function markdownToHtml(md: string): string {
  return md
    .replace(/^## (.*$)/gim, "<h2>$1</h2>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .split("\n\n")
    .map((p) => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");
}

async function getArticle(slug: string): Promise<Article | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const supabase = createClient(url, key);
  const { data } = await supabase
    .from("articles")
    .select("*")
    .eq("public_slug", slug)
    .eq("status", "published")
    .maybeSingle();

  return data as Article | null;
}

export default async function PublicArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const meta = (article.seo_meta || {}) as { description?: string };

  return (
    <div className="min-h-screen bg-page text-text-primary">
      <header className="border-b border-white/10 px-6 py-4">
        <span className="brand-font text-lg">{brand.productName}</span>
      </header>
      <article className="max-w-3xl mx-auto px-6 py-10">
        {article.hero_image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.hero_image_url} alt="" className="w-full rounded-xl mb-8" />
        )}
        <h1 className="brand-font text-4xl mb-4">{article.title}</h1>
        {meta.description && (
          <p className="text-text-muted mb-8 text-lg">{meta.description}</p>
        )}
        <div
          className="prose prose-invert max-w-none text-text-secondary leading-relaxed"
          dangerouslySetInnerHTML={{ __html: markdownToHtml(article.body || "") }}
        />
      </article>
    </div>
  );
}
