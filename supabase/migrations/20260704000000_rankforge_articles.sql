-- RankForge AI: articles + publishing calendar

CREATE TABLE IF NOT EXISTS public.articles (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title text,
    body text,
    niche text,
    status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
    seo_meta jsonb NOT NULL DEFAULT '{}'::jsonb,
    hero_image_url text,
    social_image_url text,
    affiliate_url text,
    public_slug text UNIQUE,
    published_url text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS articles_user_id_idx ON public.articles (user_id);
CREATE INDEX IF NOT EXISTS articles_status_idx ON public.articles (status);
CREATE INDEX IF NOT EXISTS articles_public_slug_idx ON public.articles (public_slug);

ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

CREATE POLICY articles_select_own ON public.articles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY articles_insert_own ON public.articles
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY articles_update_own ON public.articles
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY articles_delete_own ON public.articles
    FOR DELETE USING (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.scheduled_posts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    article_id uuid NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
    scheduled_at timestamptz NOT NULL,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'done')),
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS scheduled_posts_user_id_idx ON public.scheduled_posts (user_id);
CREATE INDEX IF NOT EXISTS scheduled_posts_scheduled_at_idx ON public.scheduled_posts (scheduled_at);

ALTER TABLE public.scheduled_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY scheduled_posts_select_own ON public.scheduled_posts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY scheduled_posts_insert_own ON public.scheduled_posts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY scheduled_posts_update_own ON public.scheduled_posts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY scheduled_posts_delete_own ON public.scheduled_posts
    FOR DELETE USING (auth.uid() = user_id);

-- Public read for published articles via slug (optional hosted pages)
CREATE POLICY articles_public_read ON public.articles
    FOR SELECT USING (status = 'published' AND public_slug IS NOT NULL);
