import { brand } from "./brand.config";

export const trainingContent = {
  pageTitle: "Training",
  pageSubtitle: `Learn how to rank articles and earn with ${brand.productName}`,
  /** Scale training — update before go-live */
  externalTrainingUrl: "https://example.com/rankforge-scale-training",
  videos: [
    {
      id: "",
      title: "Getting Started with RankForge AI",
      description: "How to write your first SEO article in under 10 minutes.",
    },
    {
      id: "",
      title: "Publishing & Affiliate Links",
      description: "Add images, SEO meta, and export HTML for your blog.",
    },
  ],
} as const;
