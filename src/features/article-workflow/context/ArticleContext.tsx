"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { storageKeys } from "@/lib/storage-keys";

interface ArticleWorkflowState {
  activeArticleId: string | null;
  setActiveArticleId: (id: string | null) => void;
  hasDraft: boolean;
  setHasDraft: (v: boolean) => void;
  hasImages: boolean;
  setHasImages: (v: boolean) => void;
  isPublished: boolean;
  setIsPublished: (v: boolean) => void;
  resetSession: () => Promise<void>;
}

const ArticleWorkflowContext = createContext<ArticleWorkflowState | null>(null);

export function ArticleWorkflowProvider({ children }: { children: React.ReactNode }) {
  const [activeArticleId, setActiveArticleIdState] = useState<string | null>(null);
  const [hasDraft, setHasDraft] = useState(false);
  const [hasImages, setHasImages] = useState(false);
  const [isPublished, setIsPublished] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(storageKeys.activeArticleId);
    if (stored) setActiveArticleIdState(stored);
    setHasDraft(localStorage.getItem(storageKeys.articleHasDraft) === "1");
    setHasImages(localStorage.getItem(storageKeys.articleHasImages) === "1");
    setIsPublished(localStorage.getItem(storageKeys.articlePublished) === "1");
  }, []);

  const setActiveArticleId = useCallback((id: string | null) => {
    setActiveArticleIdState(id);
    if (id) localStorage.setItem(storageKeys.activeArticleId, id);
    else localStorage.removeItem(storageKeys.activeArticleId);
  }, []);

  const resetSession = useCallback(async () => {
    localStorage.removeItem(storageKeys.activeArticleId);
    localStorage.removeItem(storageKeys.articleHasDraft);
    localStorage.removeItem(storageKeys.articleHasImages);
    localStorage.removeItem(storageKeys.articlePublished);
    setActiveArticleIdState(null);
    setHasDraft(false);
    setHasImages(false);
    setIsPublished(false);
    const { supabase } = await import("@/lib/supabase");
    await supabase.auth.signOut();
    window.location.href = "/login";
  }, []);

  const value = useMemo(
    () => ({
      activeArticleId,
      setActiveArticleId,
      hasDraft,
      setHasDraft: (v: boolean) => {
        setHasDraft(v);
        localStorage.setItem(storageKeys.articleHasDraft, v ? "1" : "0");
      },
      hasImages,
      setHasImages: (v: boolean) => {
        setHasImages(v);
        localStorage.setItem(storageKeys.articleHasImages, v ? "1" : "0");
      },
      isPublished,
      setIsPublished: (v: boolean) => {
        setIsPublished(v);
        localStorage.setItem(storageKeys.articlePublished, v ? "1" : "0");
      },
      resetSession,
    }),
    [activeArticleId, hasDraft, hasImages, isPublished, resetSession, setActiveArticleId]
  );

  return (
    <ArticleWorkflowContext.Provider value={value}>{children}</ArticleWorkflowContext.Provider>
  );
}

export function useArticleWorkflow() {
  const ctx = useContext(ArticleWorkflowContext);
  if (!ctx) {
    throw new Error("useArticleWorkflow must be used within ArticleWorkflowProvider");
  }
  return ctx;
}
