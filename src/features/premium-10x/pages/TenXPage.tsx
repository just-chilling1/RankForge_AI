"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, Loader2, Sparkles, Crown } from "lucide-react";
import type { Article } from "@/features/article-workflow/lib/types";

export default function TenXPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [posts, setPosts] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/articles")
      .then((r) => r.json())
      .then((d) => setArticles(d.articles ?? []));
  }, []);

  const selected = articles.find((a) => a.id === selectedId);

  const generate = async () => {
    if (!selected?.title || !selected.body) return;
    setLoading(true);
    setError("");
    try {
      const resp = await fetch("/api/generate-posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: selected.title, body: selected.body, count: 10 }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error);
      setPosts(data.posts ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const copyPost = async (text: string, idx: number) => {
    await navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-8 max-w-3xl mx-auto">
      <div className="flex items-center gap-3">
        <Crown className="text-accent" size={28} />
        <div>
          <h1 className="brand-font text-3xl text-text-primary">10X Facebook Posts</h1>
          <p className="text-sm text-text-muted">Generate 10+ post variants from one article</p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>
      )}

      <div className="card-base flex flex-col gap-4">
        <label className="text-xs font-semibold text-text-muted uppercase">Select article</label>
        <select
          className="input-base w-full"
          value={selectedId}
          onChange={(e) => { setSelectedId(e.target.value); setPosts([]); }}
        >
          <option value="">Choose an article…</option>
          {articles.map((a) => (
            <option key={a.id} value={a.id}>{a.title}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={generate}
          disabled={!selectedId || loading}
          className="btn-primary flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
          Generate 10 Posts
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {posts.map((post, idx) => (
          <div key={idx} className="card-base flex gap-3 items-start">
            <span className="text-xs font-bold text-accent shrink-0">#{idx + 1}</span>
            <p className="text-sm text-text-secondary flex-1">{post}</p>
            <button
              type="button"
              onClick={() => copyPost(post, idx)}
              className="btn-secondary shrink-0 px-3 py-2"
            >
              {copiedIdx === idx ? <Check size={14} /> : <Copy size={14} />}
            </button>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
