-- One-shot Supabase setup for ImpactGolf.
-- Paste this whole file into the Supabase SQL Editor and run it once.

-- ============================================================
-- Migration 001: Initial Schema
-- Golf Charity Subscription Platform
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE subscription_status_enum AS ENUM ('active', 'inactive', 'lapsed', 'cancelled');
CREATE TYPE subscription_plan_enum AS ENUM ('monthly', 'yearly');
CREATE TYPE draw_type_enum AS ENUM ('random', 'algorithmic');
CREATE TYPE draw_status_enum AS ENUM ('draft', 'simulated', 'published');
CREATE TYPE verification_status_enum AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE payout_status_enum AS ENUM ('pending', 'paid');

CREATE TABLE charities (
  id                uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  name              text NOT NULL,
  description       text NOT NULL,
  image_url         text,
  website_url       text,
  is_featured       boolean NOT NULL DEFAULT false,
  upcoming_events   jsonb DEFAULT '[]'::jsonb,
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_charities_is_featured ON charities(is_featured);

CREATE TABLE users (
  id                              uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name                       text NOT NULL,
  email                           text NOT NULL,
  subscription_status             subscription_status_enum NOT NULL DEFAULT 'inactive',
  subscription_plan               subscription_plan_enum,
  subscription_renewal_date       timestamptz,
  stripe_customer_id              text UNIQUE,
  stripe_subscription_id          text UNIQUE,
  selected_charity_id             uuid REFERENCES charities(id) ON DELETE SET NULL,
  charity_contribution_percentage integer NOT NULL DEFAULT 10 CHECK (charity_contribution_percentage >= 10),
  created_at                      timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_users_subscription_status ON users(subscription_status);
CREATE INDEX idx_users_stripe_customer_id ON users(stripe_customer_id);
CREATE INDEX idx_users_selected_charity_id ON users(selected_charity_id);

CREATE TABLE golf_scores (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score       integer NOT NULL CHECK (score >= 1 AND score <= 45),
  played_at   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_golf_scores_user_id ON golf_scores(user_id);
CREATE INDEX idx_golf_scores_user_played ON golf_scores(user_id, played_at DESC);

CREATE OR REPLACE FUNCTION enforce_rolling_5_scores()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM golf_scores
  WHERE id IN (
    SELECT id FROM golf_scores
    WHERE user_id = NEW.user_id
    ORDER BY played_at ASC, created_at ASC
    OFFSET 4
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_rolling_5_scores
BEFORE INSERT ON golf_scores
FOR EACH ROW EXECUTE FUNCTION enforce_rolling_5_scores();

CREATE TABLE draws (
  id                  uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_month          date NOT NULL,
  draw_type           draw_type_enum NOT NULL DEFAULT 'random',
  status              draw_status_enum NOT NULL DEFAULT 'draft',
  winning_numbers     integer[],
  jackpot_amount      numeric(12,2),
  four_match_pool     numeric(12,2),
  three_match_pool    numeric(12,2),
  jackpot_rolled_over boolean NOT NULL DEFAULT false,
  created_at          timestamptz NOT NULL DEFAULT now(),
  UNIQUE(draw_month)
);

CREATE INDEX idx_draws_draw_month ON draws(draw_month DESC);
CREATE INDEX idx_draws_status ON draws(status);

CREATE TABLE draw_entries (
  id           uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id      uuid NOT NULL REFERENCES draws(id) ON DELETE CASCADE,
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_scores  integer[] NOT NULL,
  match_count  integer NOT NULL CHECK (match_count IN (3, 4, 5)),
  prize_amount numeric(12,2) NOT NULL DEFAULT 0,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE(draw_id, user_id)
);

CREATE INDEX idx_draw_entries_draw_id ON draw_entries(draw_id);
CREATE INDEX idx_draw_entries_user_id ON draw_entries(user_id);

CREATE TABLE winner_verifications (
  id                    uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_entry_id         uuid NOT NULL REFERENCES draw_entries(id) ON DELETE CASCADE,
  user_id               uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  proof_screenshot_url  text,
  status                verification_status_enum NOT NULL DEFAULT 'pending',
  payout_status         payout_status_enum NOT NULL DEFAULT 'pending',
  admin_notes           text,
  submitted_at          timestamptz NOT NULL DEFAULT now(),
  reviewed_at           timestamptz
);

CREATE INDEX idx_winner_verifications_user_id ON winner_verifications(user_id);
CREATE INDEX idx_winner_verifications_status ON winner_verifications(status);
CREATE INDEX idx_winner_verifications_draw_entry_id ON winner_verifications(draw_entry_id);

CREATE TABLE prize_pools (
  id                       uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id                  uuid NOT NULL REFERENCES draws(id) ON DELETE CASCADE,
  active_subscriber_count  integer NOT NULL DEFAULT 0,
  total_pool               numeric(12,2) NOT NULL DEFAULT 0,
  jackpot_tier             numeric(12,2) NOT NULL DEFAULT 0,
  four_match_tier          numeric(12,2) NOT NULL DEFAULT 0,
  three_match_tier         numeric(12,2) NOT NULL DEFAULT 0,
  jackpot_rollover_from    uuid REFERENCES draws(id),
  UNIQUE(draw_id)
);

CREATE INDEX idx_prize_pools_draw_id ON prize_pools(draw_id);

CREATE TABLE subscription_events (
  id               uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          uuid NOT NULL,
  event_type       text NOT NULL,
  stripe_event_id  text,
  metadata         jsonb DEFAULT '{}'::jsonb,
  created_at       timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_subscription_events_user_id ON subscription_events(user_id);
CREATE INDEX idx_subscription_events_created_at ON subscription_events(created_at DESC);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE golf_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE charities ENABLE ROW LEVEL SECURITY;
ALTER TABLE draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE draw_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE winner_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE prize_pools ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_events ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE POLICY "Users: read own record" ON users
  FOR SELECT USING (auth.uid() = id OR is_admin());

CREATE POLICY "Users: insert own record" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users: update own record" ON users
  FOR UPDATE USING (auth.uid() = id OR is_admin());

CREATE POLICY "Admins: delete users" ON users
  FOR DELETE USING (is_admin());

CREATE POLICY "Scores: read own" ON golf_scores
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Scores: insert own" ON golf_scores
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Scores: update own or admin" ON golf_scores
  FOR UPDATE USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Scores: delete own or admin" ON golf_scores
  FOR DELETE USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Charities: public read" ON charities
  FOR SELECT USING (true);

CREATE POLICY "Charities: admin write" ON charities
  FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "Charities: admin update" ON charities
  FOR UPDATE USING (is_admin());

CREATE POLICY "Charities: admin delete" ON charities
  FOR DELETE USING (is_admin());

CREATE POLICY "Draws: public read published" ON draws
  FOR SELECT USING (status = 'published' OR is_admin());

CREATE POLICY "Draws: admin write" ON draws
  FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "Draws: admin update" ON draws
  FOR UPDATE USING (is_admin());

CREATE POLICY "Draw entries: read own or admin" ON draw_entries
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Draw entries: admin insert" ON draw_entries
  FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "Winner verifications: read own or admin" ON winner_verifications
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Winner verifications: insert own" ON winner_verifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Winner verifications: update own or admin" ON winner_verifications
  FOR UPDATE USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Prize pools: read all authenticated or admin" ON prize_pools
  FOR SELECT USING (auth.uid() IS NOT NULL OR is_admin());

CREATE POLICY "Prize pools: admin write" ON prize_pools
  FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "Prize pools: admin update" ON prize_pools
  FOR UPDATE USING (is_admin());

CREATE POLICY "Subscription events: read own or admin" ON subscription_events
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Subscription events: admin insert" ON subscription_events
  FOR INSERT WITH CHECK (is_admin());

-- ============================================================
-- Migration 002: Supabase Storage Buckets
-- ============================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'winner-proofs',
  'winner-proofs',
  false,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Winner proofs: authenticated upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'winner-proofs'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Winner proofs: read own or admin"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'winner-proofs'
  AND (
    auth.uid()::text = (storage.foldername(name))[1]
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
);

INSERT INTO storage.buckets (id, name, public)
VALUES ('charity-images', 'charity-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Charity images: public read"
ON storage.objects FOR SELECT
USING (bucket_id = 'charity-images');

CREATE POLICY "Charity images: admin upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'charity-images'
  AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);

-- ============================================================
-- Migration 003: Auth trigger for auto-creating public.users
--                + weight_direction for algorithmic draws
-- ============================================================

ALTER TABLE draws ADD COLUMN IF NOT EXISTS weight_direction text
  CHECK (weight_direction IN ('most_frequent', 'least_frequent'));

CREATE OR REPLACE FUNCTION handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, full_name, email, subscription_status)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.email, ''),
    'inactive'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_auth_user();
