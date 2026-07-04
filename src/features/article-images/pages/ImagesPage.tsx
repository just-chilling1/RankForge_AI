"use client";

import { useCallback, useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Image as ImageIcon,
  Loader2,
  RefreshCw,
  Share2,
} from "lucide-react";
import { isFeatureEnabled } from "@/config/features.config";
import { useArticleWorkflow } from "@/features/article-workflow/context/ArticleContext";
import type { Article } from "@/features/article-workflow/lib/types";

type ImageVariant = "hero" | "social";

function ImageCard({
  label,
  description,
  icon: Icon,
  imageUrl,
  loading,
  onGenerate,
}: {
  label: string;
  description: string;
  icon: typeof ImageIcon;
  imageUrl: string | null;
  loading: boolean;
  onGenerate: () => void;
}) {
  return (
    <div className="card-base flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
          <Icon size={18} className="text-accent" />
        </div>
        <div>
          <h3 className="font-semibold text-text-primary">{label}</h3>
          <p className="text-sm text-text-secondary">{description}</p>
        </div>
      </div>

      <div className="aspect-video rounded-xl border border-border-dim bg-page overflow-hidden flex items-center justify-center">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={label} className="w-full h-full object-cover" />
        ) : (
          <span className="text-xs text-text-muted uppercase tracking-widest">No image yet</span>
        )}
      </div>

      <button type="button" onClick={onGenerate} disabled={loading} className="btn-secondary w-full flex items-center justify-center gap-2">
        {loading ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Generating...
          </>
        ) : (
          <>
            <RefreshCw size={18} />
            {imageUrl ? "Regenerate" : "Generate"}
          </>
        )}
      </button>
    </div>
  );
}

function ImagesPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { activeArticleId, setHasImages } = useArticleWorkflow();

  const articleId = searchParams.get("articleId") || activeArticleId;
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<ImageVariant | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
      setArticle(data.article);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load article");
    } finally {
      setLoading(false);
    }
  }, [articleId]);

  useEffect(() => {
    loadArticle();
  }, [loadArticle]);

  const generateImage = async (variant: ImageVariant) => {
    if (!article) return;

    setGenerating(variant);
    setError("");

    try {
      const resp = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: article.title,
          niche: article.niche,
          variant,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Image generation failed");

      const field = variant === "hero" ? "hero_image_url" : "social_image_url";
      const patchResp = await fetch("/api/articles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: article.id, [field]: data.imageUrl }),
      });
      const patchData = await patchResp.json();
      if (!patchResp.ok) throw new Error(patchData.error || "Failed to save image");

      setArticle(patchData.article);
      if (patchData.article.hero_image_url) setHasImages(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Image generation failed");
    } finally {
      setGenerating(null);
    }
  };

  const saveAndContinue = async () => {
    if (!article) return;

    setSaving(true);
    setError("");

    try {
      const resp = await fetch("/api/articles", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: article.id,
          hero_image_url: article.hero_image_url,
          social_image_url: article.social_image_url,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || "Failed to save images");

      if (article.hero_image_url) setHasImages(true);

      if (isFeatureEnabled("article-publish")) {
        router.push(`/publish?articleId=${article.id}`);
      } else {
        router.push("/dashboard");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save images");
    } finally {
      setSaving(false);
    }
  };

  if (!articleId) {
    return (
      <div className="flex flex-col gap-6 max-w-2xl w-full">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 rounded-full border border-accent/20 w-fit">
          <ImageIcon size={12} className="text-accent" />
          <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Step 2 of 3</span>
        </div>
        <h1 className="brand-font text-3xl text-text-primary">Add Article Images</h1>
        <p className="text-sm text-text-secondary">
          Write an article first, then return here to generate hero and social images.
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-8 max-w-4xl w-full"
    >
      <div className="flex flex-col gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 rounded-full border border-accent/20 w-fit">
          <ImageIcon size={12} className="text-accent" />
          <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Step 2 of 3</span>
        </div>
        <h1 className="brand-font text-3xl text-text-primary">Add Article Images</h1>
        <p className="text-sm text-text-muted max-w-2xl">
          Generate a hero banner and social share image for your draft, then continue to publish.
        </p>
      </div>

      <div className="card-base flex flex-col gap-2">
        <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">Article</span>
        <h2 className="brand-font text-xl text-text-primary">{article.title}</h2>
        {article.niche && <p className="text-sm text-text-secondary">Niche: {article.niche}</p>}
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ImageCard
          label="Hero image"
          description="Wide blog header visual"
          icon={ImageIcon}
          imageUrl={article.hero_image_url}
          loading={generating === "hero"}
          onGenerate={() => generateImage("hero")}
        />
        <ImageCard
          label="Social image"
          description="Square share preview"
          icon={Share2}
          imageUrl={article.social_image_url}
          loading={generating === "social"}
          onGenerate={() => generateImage("social")}
        />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={saveAndContinue}
          disabled={saving || !article.hero_image_url}
          className="btn-primary flex items-center justify-center gap-2"
        >
          {saving ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              Continue to Publish
              <ArrowRight size={18} />
            </>
          )}
        </button>
        <button type="button" onClick={loadArticle} className="btn-secondary flex items-center justify-center gap-2">
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>
    </motion.div>
  );
}

export default function ImagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[40vh] text-text-muted gap-3">
          <Loader2 className="animate-spin text-accent" size={22} />
          <span>Loading...</span>
        </div>
      }
    >
      <ImagesPageInner />
    </Suspense>
  );
}
