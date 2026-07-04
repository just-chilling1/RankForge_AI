"use client";

import { useCallback, useEffect, useMemo, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { brand } from "@/config/brand.config";
import { isFeatureEnabled } from "@/config/features.config";
import {
  buildArticleExportHtml,
  buildArticlePreviewBody,
} from "@/features/article-publish/lib/article-html";
import { useArticleWorkflow } from "@/features/article-workflow/context/ArticleContext";
import type { Article, ArticleSeoMeta } from "@/features/article-workflow/lib/types";

const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");

function parseTags(value: string): string[] {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function PublishPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { activeArticleId, setIsPublished } = useArticleWorkflow();

  const articleId = searchParams.get("articleId") || activeArticleId;
  const [article, setArticle] = useState<Article | null>(null);
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [metaTags, setMetaTags] = useState("");
  const [loading, setLoading] = useState(true);
  const [generatingMeta, setGeneratingMeta] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [savingMeta, setSavingMeta] = useState(false);
  const [copied, setCopied] = useState<"html" | "url" | null>(null);
  const [error, setError] = useState("");

  const previewHtml = useMemo(
    () => (article ? buildArticlePreviewBody(article) : ""),
    [article]
  );

  const exportHtml = useMemo(() => {
    if (!article) return "";
    return buildArticleExportHtml({
      ...article,
      seo_meta: {
        title: metaTitle,
        description: metaDescription,
        tags: parseTags(metaTags),
      },
    });
  }, [article, metaDescription, metaTags, metaTitle]);

  const loadArticle = useCallback(async () => {
    if (!articleId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const resp = await fetch(`/api/articles?id=${encodeURIComponent(articleId)}`);
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Failed to load article");

      const loaded = data.article as Article;
      setArticle(loaded);

      const meta = (loaded.seo_meta ?? {}) as ArticleSeoMeta;
      setMetaTitle(meta.title || loaded.title || "");
      setMetaDescription(meta.description || "");
      setMetaTags(Array.isArray(meta.tags) ? meta.tags.join(", ") : "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load article");
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  const saveSeoMeta = async () => {
    if (!article) return null;

    setSavingMeta(true);
    setError("");

    try {
      const seo_meta: ArticleSeoMeta = {
        title: metaTitle.trim(),
        description: metaDescription.trim(),
        tags: parseTags(metaTags),
      };

      const resp = await fetch("/api/articles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: article.id, seo_meta }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Failed to save SEO meta");

      setArticle(data.article);
      return data.article as Article;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save SEO meta");
      return null;
    } finally {
      setSavingMeta(false);
    }
  };

  const generateMeta = async () => {
    if (!article?.title || !article.body || !article.niche) return;

    setGeneratingMeta(true);
    setError("");

    try {
      const resp = await fetch("/api/seo-meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: metaTitle || article.title,
          body: article.body,
          niche: article.niche,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Failed to generate meta");

      const meta = data.meta as ArticleSeoMeta;
      if (meta.title) setMetaTitle(meta.title);
      if (meta.description) setMetaDescription(meta.description);
      if (meta.tags?.length) setMetaTags(meta.tags.join(", "));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate meta");
    } finally {
      setGeneratingMeta(false);
    }
  };

  const publishHosted = async () => {
    if (!article) return;

    setPublishing(true);
    setError("");

    try {
      await saveSeoMeta();

      const resp = await fetch("/api/articles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: article.id,
          status: "published",
          title: article.title,
          seo_meta: {
            title: metaTitle.trim(),
            description: metaDescription.trim(),
            tags: parseTags(metaTags),
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Failed to publish article");

      setArticle(data.article);
      setIsPublished(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to publish article");
    } finally {
      setPublishing(false);
    }
  };

  const markPublishedExternal = async () => {
    if (!article) return;

    setPublishing(true);
    setError("");

    try {
      const saved = await saveSeoMeta();
      if (!saved) return;

      const resp = await fetch("/api/articles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: article.id,
          status: "published",
          seo_meta: {
            title: metaTitle.trim(),
            description: metaDescription.trim(),
            tags: parseTags(metaTags),
          },
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Failed to update status");

      setArticle(data.article);
      setIsPublished(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to update status");
    } finally {
      setPublishing(false);
    }
  };

  const copyText = async (text: string, kind: "html" | "url") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      setError("Could not copy to clipboard");
    }
  };

  if (!articleId) {
    return (
      <div className="flex flex-col gap-6 max-w-2xl w-full">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 rounded-full border border-accent/20 w-fit">
          <Globe size={12} className="text-accent" />
          <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Step 3 of 3</span>
        </div>
        <h1 className="brand-font text-3xl text-text-primary">Publish & Export</h1>
        <p className="text-sm text-text-secondary">
          Complete the images step first, or open this page with an article ID in the URL.
        </p>
        {isFeatureEnabled("article-wizard") && (
          <Link href="/create" className="btn-primary w-fit">
            Go to Write Article
          </Link>
        )}
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-text-muted gap-3">
        <Loader2 className="animate-spin text-accent" size={22} />
        <span>Loading article...</span>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="flex flex-col gap-4 max-w-xl w-full">
        <h1 className="brand-font text-2xl text-text-primary">Article not found</h1>
        <p className="text-sm text-text-secondary">{error || "This draft could not be loaded."}</p>
        <Link href="/dashboard" className="btn-secondary w-fit">
          Back to Home
        </Link>
      </div>
    );
  }

  const isPublished = article.status === "published";

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-8 max-w-5xl w-full"
    >
      <div className="flex flex-col gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 rounded-full border border-accent/20 w-fit">
          <Globe size={12} className="text-accent" />
          <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Step 3 of 3</span>
        </div>
        <h1 className="brand-font text-3xl text-text-primary">Publish & Export</h1>
        <p className="text-sm text-text-muted max-w-2xl">
          Review your article, tune SEO meta, then copy HTML for external sites or publish to a public{" "}
          {brand.productName} URL.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {isPublished && article.published_url && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-base flex flex-col sm:flex-row sm:items-center gap-3 border border-accent/20"
        >
          <div className="flex items-center gap-2 text-accent">
            <Check size={18} />
            <span className="text-sm font-semibold">Published</span>
          </div>
          <a
            href={article.published_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-text-secondary hover:text-accent truncate flex-1"
          >
            {article.published_url}
          </a>
          <button
            type="button"
            onClick={() => copyText(article.published_url!, "url")}
            className="btn-secondary shrink-0 flex items-center gap-2"
          >
            {copied === "url" ? <Check size={16} /> : <Copy size={16} />}
            {copied === "url" ? "Copied" : "Copy URL"}
          </button>
        </motion.div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card-base flex flex-col gap-4"
        >
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Preview</span>
            <h2 className="brand-font text-xl text-text-primary mt-2">{article.title}</h2>
            {article.niche && <p className="text-sm text-text-secondary mt-1">Niche: {article.niche}</p>}
          </div>

          {article.hero_image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.hero_image_url}
              alt={article.title ?? ""}
              className="w-full rounded-xl border border-border-dim object-cover max-h-56"
            />
          )}

          <div
            className="prose prose-invert max-w-none text-sm text-text-secondary max-h-80 overflow-y-auto [&_p]:mb-4"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        </motion.div>

        <div className="flex flex-col gap-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="card-base flex flex-col gap-4"
          >
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">SEO metadata</span>
              <p className="text-sm text-text-secondary mt-1">
                These fields power search snippets and social previews.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Meta title</label>
              <input
                type="text"
                value={metaTitle}
                onChange={(e) => setMetaTitle(e.target.value)}
                className="input-base w-full"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">
                Meta description
              </label>
              <textarea
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                rows={4}
                className="input-base w-full resize-y min-h-[100px]"
              />
              <button
                type="button"
                onClick={generateMeta}
                disabled={generatingMeta}
                className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2"
              >
                {generatingMeta ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    AI Generate Meta
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Tags</label>
              <input
                type="text"
                value={metaTags}
                onChange={(e) => setMetaTags(e.target.value)}
                placeholder="seo, affiliate, marketing"
                className="input-base w-full"
              />
            </div>

            <button
              type="button"
              onClick={saveSeoMeta}
              disabled={savingMeta}
              className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2"
            >
              {savingMeta ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving...
                </>
              ) : (
                "Save SEO meta"
              )}
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card-base flex flex-col gap-4"
          >
            <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Publish options</span>

            <button
              type="button"
              onClick={() => copyText(exportHtml, "html")}
              className="btn-secondary w-full flex items-center justify-center gap-2"
            >
              {copied === "html" ? <Check size={18} /> : <Copy size={18} />}
              {copied === "html" ? "HTML copied" : "Copy export HTML"}
            </button>

            {appUrl ? (
              <button
                type="button"
                onClick={publishHosted}
                disabled={publishing}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {publishing ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Globe size={18} />
                    Publish to {brand.productName} URL
                  </>
                )}
              </button>
            ) : (
              <p className="text-xs text-text-muted">
                Set <code className="text-accent">NEXT_PUBLIC_APP_URL</code> to enable hosted public pages.
              </p>
            )}

            <div className="rounded-xl border border-border-dim bg-page/40 p-4 flex flex-col gap-3">
              <p className="text-sm font-semibold text-text-primary flex items-center gap-2">
                <ExternalLink size={16} className="text-accent" />
                Manual publish
              </p>
              <ol className="text-sm text-text-secondary list-decimal list-inside space-y-1">
                <li>Copy the export HTML and paste it into your site builder or CMS.</li>
                <li>Set the page slug and meta fields to match what you entered above.</li>
                <li>Mark as published here once the live page is up.</li>
              </ol>
              <button
                type="button"
                onClick={markPublishedExternal}
                disabled={publishing}
                className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2"
              >
                Mark as published
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        {isFeatureEnabled("portfolio") && isPublished && (
          <Link href="/saved" className="btn-primary flex items-center justify-center gap-2">
            My Articles
            <ArrowRight size={18} />
          </Link>
        )}
        <button
          type="button"
          onClick={() => router.push(`/images?articleId=${article.id}`)}
          className="btn-secondary flex items-center justify-center gap-2"
        >
          Back to Images
        </button>
        <button type="button" onClick={loadArticle} className="btn-secondary flex items-center justify-center gap-2">
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>
    </motion.div>
  );
}

export default function PublishPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[40vh] text-text-muted gap-3">
          <Loader2 className="animate-spin text-accent" size={22} />
          <span>Loading...</span>
        </div>
      }
    >
      <PublishPageInner />
    </Suspense>
  );
}
