"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  FileText, ArrowRight, Loader2, Link as LinkIcon, Sparkles, Check,
} from "lucide-react";
import { brand } from "@/config/brand.config";
import { useArticleWorkflow } from "@/features/article-workflow/context/ArticleContext";

type Step = "niche" | "headlines" | "generating" | "done";

export default function CreatePage() {
  const router = useRouter();
  const { setActiveArticleId, setHasDraft } = useArticleWorkflow();

  const [step, setStep] = useState<Step>("niche");
  const [savedArticleId, setSavedArticleId] = useState<string | null>(null);
  const [niche, setNiche] = useState("");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [productContext, setProductContext] = useState("");
  const [headlines, setHeadlines] = useState<string[]>([]);
  const [selectedHeadline, setSelectedHeadline] = useState("");
  const [articleBody, setArticleBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const scrapeUrl = async () => {
    if (!affiliateUrl) return;
    setLoading(true);
    setError("");
    try {
      const resp = await fetch("/api/scrape-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: affiliateUrl }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error);
      setProductContext(data.context);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to scan URL");
    } finally {
      setLoading(false);
    }
  };

  const fetchHeadlines = async () => {
    if (!niche.trim()) return;
    setLoading(true);
    setError("");
    try {
      const resp = await fetch("/api/suggest-headlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche: niche.trim(), productContext }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error);
      setHeadlines(data.headlines || []);
      setStep("headlines");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to get headlines");
    } finally {
      setLoading(false);
    }
  };

  const generateAndSave = async (headline: string) => {
    setSelectedHeadline(headline);
    setStep("generating");
    setLoading(true);
    setError("");
    try {
      const genResp = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          niche: niche.trim(),
          headline,
          affiliateUrl: affiliateUrl || undefined,
        }),
      });
      const genData = await genResp.json();
      if (!genResp.ok) throw new Error(genData.error);

      const body = genData.body as string;
      setArticleBody(body);

      const saveResp = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: headline,
          body,
          niche: niche.trim(),
          affiliate_url: affiliateUrl || null,
        }),
      });
      const saveData = await saveResp.json();
      if (!saveResp.ok) throw new Error(saveData.error);

      setActiveArticleId(saveData.article.id);
      setSavedArticleId(saveData.article.id);
      setHasDraft(true);
      setStep("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate article");
      setStep("headlines");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col gap-8 max-w-2xl mx-auto w-full"
    >
      <div className="flex flex-col gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 rounded-full border border-accent/20 w-fit">
          <FileText size={12} className="text-accent" />
          <span className="text-[10px] font-bold text-accent uppercase tracking-wider">Step 1 of 3</span>
        </div>
        <h1 className="brand-font text-3xl text-text-primary">Write Your SEO Article</h1>
        <p className="text-sm text-text-muted">
          Enter a niche or product URL. {brand.productName} will suggest headlines and write a full ranking article.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {step === "niche" && (
        <div className="card-base flex flex-col gap-5">
          <div>
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">Article niche</label>
            <input
              className="input-base mt-2 w-full"
              placeholder="e.g. best standing desks for back pain"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-text-muted uppercase tracking-wide">
              Affiliate link (optional)
            </label>
            <div className="flex gap-2 mt-2">
              <input
                className="input-base flex-1"
                placeholder="https://amazon.com/..."
                value={affiliateUrl}
                onChange={(e) => setAffiliateUrl(e.target.value)}
              />
              <button
                type="button"
                onClick={scrapeUrl}
                disabled={!affiliateUrl || loading}
                className="btn-secondary shrink-0 px-4"
              >
                <LinkIcon size={16} />
              </button>
            </div>
            {productContext && (
              <p className="text-xs text-text-muted mt-2 line-clamp-2">Product context loaded from URL.</p>
            )}
          </div>
          <button
            type="button"
            onClick={fetchHeadlines}
            disabled={!niche.trim() || loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            Suggest Headlines
          </button>
        </div>
      )}

      {step === "headlines" && (
        <div className="card-base flex flex-col gap-4">
          <p className="text-sm text-text-secondary">Pick a headline to generate your full article:</p>
          <div className="flex flex-col gap-2">
            {headlines.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => generateAndSave(h)}
                disabled={loading}
                className="text-left p-4 rounded-lg border border-white/10 hover:border-accent/40 hover:bg-accent/5 transition-colors"
              >
                <span className="text-sm font-medium text-text-primary">{h}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep("niche")} className="text-xs text-text-muted hover:text-accent">
            ← Change niche
          </button>
        </div>
      )}

      {step === "generating" && (
        <div className="card-base flex flex-col items-center gap-4 py-12">
          <Loader2 size={32} className="animate-spin text-accent" />
          <p className="text-text-secondary">Writing your SEO article…</p>
          <p className="text-xs text-text-muted max-w-sm text-center">{selectedHeadline}</p>
        </div>
      )}

      {step === "done" && (
        <div className="card-base flex flex-col gap-5">
          <div className="flex items-center gap-3 text-accent">
            <Check size={24} />
            <span className="font-bold">Article saved as draft</span>
          </div>
          <div className="prose prose-invert max-w-none text-sm text-text-secondary whitespace-pre-wrap max-h-64 overflow-y-auto rounded-lg border border-white/10 p-4">
            {articleBody.slice(0, 1200)}
            {articleBody.length > 1200 ? "…" : ""}
          </div>
          <button
            type="button"
            onClick={() => router.push(savedArticleId ? `/images?articleId=${savedArticleId}` : "/images")}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            Continue to Images
            <ArrowRight size={18} />
          </button>
        </div>
      )}
    </motion.div>
  );
}
