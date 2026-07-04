"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, Crown, Loader2, Plus, Trash2 } from "lucide-react";
import type { Article, ScheduledPost } from "@/features/article-workflow/lib/types";

export default function AutomationPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [scheduled, setScheduled] = useState<ScheduledPost[]>([]);
  const [articleId, setArticleId] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [aResp, sResp] = await Promise.all([
      fetch("/api/articles"),
      fetch("/api/scheduled-posts"),
    ]);
    const aData = await aResp.json();
    const sData = await sResp.json();
    setArticles(aData.articles ?? []);
    setScheduled(sData.scheduled ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const schedule = async () => {
    if (!articleId || !date) return;
    setSaving(true);
    await fetch("/api/scheduled-posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ article_id: articleId, scheduled_at: new Date(date).toISOString() }),
    });
    setArticleId("");
    setDate("");
    await load();
    setSaving(false);
  };

  const remove = async (id: string) => {
    await fetch(`/api/scheduled-posts?id=${id}`, { method: "DELETE" });
    setScheduled((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col gap-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3">
        <Crown className="text-accent" size={28} />
        <div>
          <h1 className="brand-font text-3xl text-text-primary">Publish Calendar</h1>
          <p className="text-sm text-text-muted">Plan when to publish each article (manual publish reminders)</p>
        </div>
      </div>

      <div className="card-base flex flex-col gap-4">
        <h3 className="font-semibold flex items-center gap-2">
          <Plus size={16} />
          Schedule article
        </h3>
        <select className="input-base w-full" value={articleId} onChange={(e) => setArticleId(e.target.value)}>
          <option value="">Select article…</option>
          {articles.map((a) => (
            <option key={a.id} value={a.id}>{a.title}</option>
          ))}
        </select>
        <input
          type="datetime-local"
          className="input-base w-full"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button type="button" onClick={schedule} disabled={!articleId || !date || saving} className="btn-primary">
          {saving ? <Loader2 size={16} className="animate-spin mx-auto" /> : "Add to calendar"}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="animate-spin text-accent" /></div>
      ) : scheduled.length === 0 ? (
        <p className="text-center text-text-muted text-sm">No scheduled posts yet.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {scheduled.map((item) => (
            <div key={item.id} className="card-base flex items-center gap-4">
              <Calendar className="text-accent shrink-0" size={20} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-text-primary truncate">
                  {(item.article as { title?: string })?.title ?? "Article"}
                </p>
                <p className="text-xs text-text-muted">
                  {new Date(item.scheduled_at).toLocaleString()}
                </p>
              </div>
              <Link href={`/publish?articleId=${item.article_id}`} className="btn-secondary text-xs py-2 px-3">
                Open
              </Link>
              <button type="button" onClick={() => remove(item.id)} className="text-red-400 p-2">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
