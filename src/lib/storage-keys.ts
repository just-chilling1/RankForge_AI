import { brand } from "@/config/brand.config";

const prefix = brand.storagePrefix;

export const storageKeys = {
  workflowKeyword: `${prefix}_current_keyword`,
  workflowVariations: `${prefix}_current_variations`,
  workflowChip: `${prefix}_current_chip`,
  workflowAffiliate: `${prefix}_current_affiliate`,
  workflowSelectedPosts: `${prefix}_selected_posts`,
  workflowHistory: `${prefix}_history`,
  autopilotCompleted: `${prefix}_autopilot_completed`,
  activeArticleId: `${prefix}_active_article_id`,
  articleHasDraft: `${prefix}_article_has_draft`,
  articleHasImages: `${prefix}_article_has_images`,
  articlePublished: `${prefix}_article_published`,
} as const;
