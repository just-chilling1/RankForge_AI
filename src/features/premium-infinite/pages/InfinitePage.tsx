"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Infinity, Loader2, Sparkles, Crown, Check } from "lucide-react";

export default function InfinitePage() {
  const [niche, setNiche] = useState("");
  const [count, setCount] = useState(3);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const runBatch = async () => {
    if (!niche.trim()) return;
    setLoading(true);
    setDone(false);
    setProgress(0);
    setError("");

    try {
      const headResp = await fetch("/api/suggest-headlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ niche: niche.trim() }),
      });
      const headData = await headResp.json();
      if (!headResp.ok) throw new Error(headData.error);

      const headlines = (headData.headlines as string[]).slice(0, count);

      for (let i = 0; i < headlines.length; i++) {
        const headline = headlines[i];
        const genResp = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ niche: niche.trim(), headline }),
        });
        const genData = await genResp.json();
        if (!genResp.ok) throw new Error(genData.error);

        await fetch("/api/articles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: headline,
            body: genData.body,
            niche: niche.trim(),
          }),
        });

        setProgress(i + 1);
      }

      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Batch failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-8 max-w-xl mx-auto">
      <div className="flex items-center gap-3">
        <Crown className="text-accent" size={28} />
        <div>
          <h1 className="brand-font text-3xl text-text-primary">Infinite Articles</h1>
          <p className="text-sm text-text-muted">Batch-generate multiple articles from one niche</p>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</div>
      )}

      <div className="card-base flex flex-col gap-4">
        <input
          className="input-base w-full"
          placeholder="Enter niche…"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
        />
        <div>
          <label className="text-xs text-text-muted">Number of articles: {count}</label>
          <input
            type="range"
            min={1}
            max={5}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="w-full mt-2"
          />
        </div>
        <button
          type="button"
          onClick={runBatch}
          disabled={!niche.trim() || loading}
          className="btn-primary flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Infinity size={18} />}
          Generate {count} Articles
        </button>
      </div>

      {loading && (
        <div className="card-base text-center py-8">
          <p className="text-text-secondary">Generating article {progress} of {count}…</p>
          <div className="mt-4 h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-accent transition-all"
              style={{ width: `${(progress / count) * 100}%` }}
            />
          </div>
        </div>
      )}

      {done && (
        <div className="card-base flex items-center gap-3 text-accent">
          <Check size={24} />
          <span>{count} articles saved to My Articles</span>
        </div>
      )}
    </motion.div>
  );
}
