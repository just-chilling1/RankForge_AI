"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FolderOpen, Loader2, Trash2, FileText, Globe, Filter,
} from "lucide-react";
import { clsx } from "clsx";
import type { Article } from "@/features/article-workflow/lib/types";

type FilterStatus = "all" | "draft" | "published";

export default function PortfolioPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  const load = async (status?: FilterStatus) => {
    setLoading(true);
    const q = status && status !== "all" ? `?status=${status}` : "";
    const resp = await fetch(`/api/articles${q}`);
    const data = await resp.json();
    setArticles(data.articles ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load(filter === "all" ? undefined : filter);
  }, [filter]);

  const remove = async (id: string) => {
    if (!confirm("Delete this article?")) return;
    setDeleting(id);
    await fetch(`/api/articles?id=${id}`, { method: "DELETE" });
    setArticles((prev) => prev.filter((a) => a.id !== id));
    setDeleting(null);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-8 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="brand-font text-3xl text-text-primary flex items-center gap-2">
            <FolderOpen className="text-accent" size={28} />
            My Articles
          </h1>
          <p className="text-sm text-text-muted mt-1">All drafts and published SEO content</p>
        </div>
        <Link href="/create" className="btn-primary w-fit">
          Write New Article
        </Link>
      </div>

      <div className="flex gap-2">
        {(["all", "draft", "published"] as const).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={clsx(
              "px-4 py-2 rounded-lg text-sm font-medium border transition-colors flex items-center gap-2",
              filter === f
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-white/10 text-text-muted hover:text-text-primary"
            )}
          >
            {f === "all" && <Filter size={14} />}
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-accent" size={32} />
        </div>
      ) : articles.length === 0 ? (
        <div className="card-base text-center py-12">
          <FileText className="mx-auto text-text-muted mb-4" size={40} />
          <p className="text-text-secondary">No articles yet. Create your first SEO article.</p>
          <Link href="/create" className="btn-primary inline-flex mt-4">
            Get Started
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {articles.map((article) => (
            <div key={article.id} className="card-base flex flex-col gap-3">
              {article.hero_image_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={article.hero_image_url}
                  alt=""
                  className="w-full h-32 object-cover rounded-lg"
                />
              ) : (
                <div className="w-full h-32 rounded-lg bg-white/5 flex items-center justify-center">
                  <FileText className="text-text-muted" size={32} />
                </div>
              )}
              <div className="flex-1">
                <span
                  className={clsx(
                    "text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full",
                    article.status === "published"
                      ? "bg-green-500/20 text-green-400"
                      : "bg-white/10 text-text-muted"
                  )}
                >
                  {article.status}
                </span>
                <h3 className="font-semibold text-text-primary mt-2 line-clamp-2">{article.title}</h3>
                <p className="text-xs text-text-muted mt-1">{article.niche}</p>
              </div>
              <div className="flex gap-2 pt-2 border-t border-white/10">
                <Link
                  href={`/publish?articleId=${article.id}`}
                  className="btn-secondary flex-1 text-center text-xs py-2"
                >
                  Edit
                </Link>
                {article.published_url && (
                  <a
                    href={article.published_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary px-3 py-2"
                    aria-label="View published"
                  >
                    <Globe size={14} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => remove(article.id)}
                  disabled={deleting === article.id}
                  className="px-3 py-2 rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10"
                  aria-label="Delete"
                >
                  {deleting === article.id ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
