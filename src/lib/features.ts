import { isFeatureEnabled, type FeatureId } from "@/config/features.config";
import {
  homeNav,
  workflowSteps,
  articleWorkflowSteps,
  coreResourceNav,
  resourceNav,
  upgradeNav,
  type NavItem,
} from "@/config/navigation.config";

function filterNav(items: NavItem[]): NavItem[] {
  return items.filter((item) => !item.feature || isFeatureEnabled(item.feature));
}

export function getVisibleWorkflowSteps(): NavItem[] {
  if (isFeatureEnabled("article-wizard")) {
    return filterNav(articleWorkflowSteps);
  }
  return filterNav(workflowSteps);
}

export function getCoreResourceNav(): NavItem[] {
  return filterNav(coreResourceNav);
}

export function getVisibleResourceNav(): NavItem[] {
  return filterNav(resourceNav);
}

export function getVisibleUpgradeNav(): NavItem[] {
  return filterNav(upgradeNav);
}

export function isNavItemLocked(
  item: NavItem,
  workflowProgress: number
): boolean {
  if (!item.requiresWorkflowStep) return false;
  return workflowProgress < item.requiresWorkflowStep;
}

export function getWorkflowProgress(
  pathname: string,
  hasVariations: boolean,
  hasAnalysis: boolean,
  hasSelectedAds: boolean
): number {
  if (pathname === "/replies" && hasSelectedAds) return 4;
  if (pathname === "/radar" || hasSelectedAds) return 3;
  if (pathname === "/analysis" || hasAnalysis) return 2;
  if (pathname === "/search" || hasVariations) return 1;
  return 0;
}

export function getArticleWorkflowProgress(
  pathname: string,
  hasDraft: boolean,
  hasImages: boolean,
  isPublished: boolean
): number {
  if (isPublished || pathname === "/saved") return 4;
  if (pathname === "/publish" || hasImages) return 3;
  if (pathname === "/images" || hasDraft) return 2;
  if (pathname === "/create") return 1;
  return hasDraft ? 2 : 0;
}

export function isArticleWorkflowEnabled(): boolean {
  return isFeatureEnabled("article-wizard");
}
