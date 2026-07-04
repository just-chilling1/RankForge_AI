"use client";

import { usePathname } from "next/navigation";
import { isFeatureEnabled } from "@/config/features.config";
import { getArticleWorkflowProgress } from "@/lib/features";
import { WorkflowNavProvider } from "@/context/WorkflowNavContext";
import { ArticleWorkflowProvider, useArticleWorkflow } from "./context/ArticleContext";

function ArticleWorkflowNavBridge({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { hasDraft, hasImages, isPublished, resetSession } = useArticleWorkflow();

  const progress = getArticleWorkflowProgress(pathname, hasDraft, hasImages, isPublished);

  return (
    <WorkflowNavProvider value={{ progress, resetSession }}>{children}</WorkflowNavProvider>
  );
}

export function ArticleWorkflowRootProvider({ children }: { children: React.ReactNode }) {
  if (!isFeatureEnabled("article-wizard")) {
    return <>{children}</>;
  }

  return (
    <ArticleWorkflowProvider>
      <ArticleWorkflowNavBridge>{children}</ArticleWorkflowNavBridge>
    </ArticleWorkflowProvider>
  );
}
