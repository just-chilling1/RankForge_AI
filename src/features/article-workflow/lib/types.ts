export interface ArticleSeoMeta {
  title?: string;
  description?: string;
  tags?: string[];
}

export interface Article {
  id: string;
  user_id: string;
  title: string | null;
  body: string | null;
  niche: string | null;
  status: "draft" | "published";
  seo_meta: ArticleSeoMeta;
  hero_image_url: string | null;
  social_image_url: string | null;
  affiliate_url: string | null;
  public_slug: string | null;
  published_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ScheduledPost {
  id: string;
  user_id: string;
  article_id: string;
  scheduled_at: string;
  status: "pending" | "done";
  created_at: string;
  article?: Pick<Article, "id" | "title" | "niche">;
}
