"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  FileText,
  FolderOpen,
  Globe,
  GraduationCap,
  Headphones,
  Image,
  Loader2,
  Plus,
  Sparkles,
} from "lucide-react";
import { brand } from "@/config/brand.config";
import { getVisibleWorkflowSteps } from "@/lib/features";
import { isFeatureEnabled } from "@/config/features.config";
import type { Article } from "@/features/article-workflow/lib/types";

const WORKFLOW_CARDS = [
  {
    path: "/create",
    icon: FileText,
    step: "Step 1",
    title: "Write Article",
    body: "Enter a niche, pick a headline, and generate a full SEO article with affiliate CTAs.",
  },
  {
    path: "/images",
    icon: Image,
    step: "Step 2",
    title: "Add Images",
    body: "Generate hero and social share images for your article.",
  },
  {
    path: "/publish",
    icon: Globe,
    step: "Step 3",
    title: "Publish",
    body: "Set SEO meta, copy HTML, or publish to your live page.",
  },
];

const QUICK_ACTIONS = [
  {
    href: "/create",
    icon: Plus,
    label: "New Article",
    primary: true,
  },
  {
    href: "/saved",
    icon: FolderOpen,
    label: "My Articles",
    feature: "portfolio",
  },
  {
    href: "/training",
    icon: GraduationCap,
    label: "Training",
    feature: "training",
  },
  {
    href: "/support",
    icon: Headphones,
    label: "Support",
  },
] as const;

export default function DashboardPage() {
  const workflowSteps = getVisibleWorkflowSteps();
  const firstStep = workflowSteps[0];
  const hasArticleWorkflow = isFeatureEnabled("article-wizard");
  const [articles, setArticles] = useState<Article[]>([]);
  const [loadingArticles, setLoadingArticles] = useState(hasArticleWorkflow);

  useEffect(() => {
    if (!hasArticleWorkflow) return;

    let mounted = true;
    setLoadingArticles(true);

    fetch("/api/articles")
      .then((response) => response.json())
      .then((data) => {
        if (mounted) setArticles(data.articles ?? []);
      })
      .catch(() => {
        if (mounted) setArticles([]);
      })
      .finally(() => {
        if (mounted) setLoadingArticles(false);
      });

    return () => {
      mounted = false;
    };
  }, [hasArticleWorkflow]);

  const publishedCount = articles.filter((article) => article.status === "published").length;
  const draftCount = articles.filter((article) => article.status !== "published").length;
  const recentArticles = articles.slice(0, 3);

  return (
    <div className="flex flex-col gap-8 sm:gap-10 w-full">
      <section className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[#080e18] p-6 sm:p-8 lg:p-10 shadow-[0_18px_70px_rgba(0,0,0,0.28)]">
        <div className="absolute inset-0 bg-linear-to-br from-accent/15 via-transparent to-brand-primary/10" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_320px] lg:items-center">
          <div className="flex flex-col gap-4">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-3 py-1">
              <Sparkles size={13} className="text-accent" />
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-accent">
                AI-Powered SEO Income Engine
              </span>
            </div>
            <div className="flex flex-col gap-3">
              <h1 className="brand-font text-3xl text-text-primary tracking-tight sm:text-4xl lg:text-5xl">
                Welcome to {brand.productName}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-text-secondary sm:text-lg">
                {hasArticleWorkflow
                  ? "Build SEO affiliate articles from idea to published page. Start with a niche, generate visuals, then export or publish when ready."
                  : "Your workspace is ready. Use the sidebar to open Training or contact Support."}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {firstStep ? (
                <Link href={firstStep.path} className="btn-primary inline-flex items-center gap-2 px-5 sm:px-6">
                  <Sparkles size={18} />
                  Start Writing
                  <ArrowRight size={18} />
                </Link>
              ) : null}
              {isFeatureEnabled("portfolio") && (
                <Link href="/saved" className="btn-secondary inline-flex items-center gap-2 px-5 sm:px-6">
                  <FolderOpen size={18} />
                  My Articles
                </Link>
              )}
            </div>
          </div>

          {hasArticleWorkflow && (
            <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <BarChart3 size={18} className="mb-3 text-accent" />
                <p className="text-2xl font-black text-text-primary">{articles.length}</p>
                <p className="text-xs text-text-muted">Total articles</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <Clock3 size={18} className="mb-3 text-accent" />
                <p className="text-2xl font-black text-text-primary">{draftCount}</p>
                <p className="text-xs text-text-muted">Drafts</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                <CheckCircle2 size={18} className="mb-3 text-accent" />
                <p className="text-2xl font-black text-text-primary">{publishedCount}</p>
                <p className="text-xs text-text-muted">Published</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_ACTIONS.filter((action) => !("feature" in action) || isFeatureEnabled(action.feature)).map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.href}
              href={action.href}
              className={
                "primary" in action && action.primary
                  ? "btn-primary flex items-center justify-center gap-2"
                  : "flex items-center justify-center gap-2 rounded-lg border border-border-dim px-5 py-3 font-semibold text-text-primary transition-colors hover:bg-white/5"
              }
            >
              <Icon size={18} />
              {action.label}
            </Link>
          );
        })}
      </section>

      {hasArticleWorkflow && (
        <>
          <section className="flex flex-col gap-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="brand-font text-2xl text-text-primary">Your 3-step workflow</h2>
                <p className="mt-1 text-sm text-text-muted">Follow the path from article draft to publish-ready page.</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {WORKFLOW_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <Link
                    key={card.path}
                    href={card.path}
                    className="card-base group flex min-h-[180px] flex-col gap-4 transition-colors hover:border-accent/30"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10">
                        <Icon className="text-accent transition-transform group-hover:scale-110" size={22} />
                      </div>
                      <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                        {card.step}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-2">
                      <h3 className="font-bold text-text-primary">{card.title}</h3>
                      <p className="text-sm leading-relaxed text-text-muted">{card.body}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-accent">
                      Open step
                      <ArrowRight size={15} />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="card-base flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="brand-font text-xl text-text-primary">Recent articles</h2>
                  <p className="mt-1 text-sm text-text-muted">Continue where you left off.</p>
                </div>
                {isFeatureEnabled("portfolio") && (
                  <Link href="/saved" className="text-sm font-semibold text-accent hover:underline">
                    View all
                  </Link>
                )}
              </div>

              {loadingArticles ? (
                <div className="flex items-center gap-3 py-8 text-text-muted">
                  <Loader2 className="animate-spin text-accent" size={20} />
                  Loading articles...
                </div>
              ) : recentArticles.length > 0 ? (
                <div className="flex flex-col divide-y divide-white/10">
                  {recentArticles.map((article) => (
                    <Link
                      key={article.id}
                      href={`/publish?articleId=${article.id}`}
                      className="group flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5">
                        {article.hero_image_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={article.hero_image_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <FileText size={19} className="text-text-muted" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-text-primary group-hover:text-accent">
                          {article.title || "Untitled article"}
                        </p>
                        <p className="mt-0.5 text-xs text-text-muted">{article.niche || "No niche yet"}</p>
                      </div>
                      <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                        {article.status}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 text-sm text-text-secondary">
                  No articles yet. Create your first SEO draft to start filling your workspace.
                </div>
              )}
            </div>

            <div className="card-base flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-2">
                <h2 className="brand-font text-xl text-text-primary">Need a quick launch path?</h2>
                <p className="text-sm leading-relaxed text-text-muted">
                  Start with one buyer-intent niche, create the article, add a hero image, then publish or copy the HTML into your site builder.
                </p>
              </div>
              <div className="grid gap-3">
                <Link href="/create" className="btn-primary flex items-center justify-center gap-2">
                  Create Article
                  <ArrowRight size={18} />
                </Link>
                <Link href="/training" className="btn-secondary flex items-center justify-center gap-2">
                  <GraduationCap size={18} />
                  Watch Training
                </Link>
              </div>
            </div>
          </section>
        </>
      )}

    </div>
  );
}
