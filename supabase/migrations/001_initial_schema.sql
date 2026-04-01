-- ============================================================
-- Migration 001: Initial Schema
-- Golf Charity Subscription Platform
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE subscription_status_enum AS ENUM ('active', 'inactive', 'lapsed', 'cancelled');
CREATE TYPE subscription_plan_enum AS ENUM ('monthly', 'yearly');
CREATE TYPE draw_type_enum AS ENUM ('random', 'algorithmic');
CREATE TYPE draw_status_enum AS ENUM ('draft', 'simulated', 'published');
CREATE TYPE verification_status_enum AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE payout_status_enum AS ENUM ('pending', 'paid');

-- ============================================================
-- CHARITIES TABLE
-- (Created before users because users FK to charities)
-- ============================================================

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

-- ============================================================
-- USERS TABLE (extends auth.users)
-- ============================================================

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

-- ============================================================
-- GOLF SCORES TABLE
-- ============================================================

CREATE TABLE golf_scores (
  id          uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score       integer NOT NULL CHECK (score >= 1 AND score <= 45),
  played_at   date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_golf_scores_user_id ON golf_scores(user_id);
CREATE INDEX idx_golf_scores_user_played ON golf_scores(user_id, played_at DESC);

-- Trigger: enforce max 5 scores per user, auto-delete oldest on 6th insert
CREATE OR REPLACE FUNCTION enforce_rolling_5_scores()
RETURNS TRIGGER AS $$
BEGIN
  -- Delete oldest score(s) if user already has 5
  DELETE FROM golf_scores
  WHERE id IN (
    SELECT id FROM golf_scores
    WHERE user_id = NEW.user_id
    ORDER BY played_at ASC, created_at ASC
    OFFSET 4  -- keep 4, the new one makes 5
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_rolling_5_scores
BEFORE INSERT ON golf_scores
FOR EACH ROW EXECUTE FUNCTION enforce_rolling_5_scores();

-- ============================================================
-- DRAWS TABLE
-- ============================================================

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

-- ============================================================
-- DRAW ENTRIES TABLE
-- ============================================================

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

-- ============================================================
-- WINNER VERIFICATIONS TABLE
-- ============================================================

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

-- ============================================================
-- PRIZE POOLS TABLE
-- ============================================================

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

-- ============================================================
-- SUBSCRIPTION EVENTS (audit log)
-- ============================================================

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

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE golf_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE charities ENABLE ROW LEVEL SECURITY;
ALTER TABLE draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE draw_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE winner_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE prize_pools ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_events ENABLE ROW LEVEL SECURITY;

-- Helper function: check if current user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN (
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- USERS RLS
CREATE POLICY "Users: read own record" ON users
  FOR SELECT USING (auth.uid() = id OR is_admin());

CREATE POLICY "Users: insert own record" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users: update own record" ON users
  FOR UPDATE USING (auth.uid() = id OR is_admin());

CREATE POLICY "Admins: delete users" ON users
  FOR DELETE USING (is_admin());

-- GOLF SCORES RLS
CREATE POLICY "Scores: read own" ON golf_scores
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Scores: insert own" ON golf_scores
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Scores: update own or admin" ON golf_scores
  FOR UPDATE USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "Scores: delete own or admin" ON golf_scores
  FOR DELETE USING (auth.uid() = user_id OR is_admin());

-- CHARITIES RLS (public read, admin write)
CREATE POLICY "Charities: public read" ON charities
  FOR SELECT USING (true);

CREATE POLICY "Charities: admin write" ON charities
  FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "Charities: admin update" ON charities
  FOR UPDATE USING (is_admin());

CREATE POLICY "Charities: admin delete" ON charities
  FOR DELETE USING (is_admin());

-- DRAWS RLS (public read published, admin write)
CREATE POLICY "Draws: public read published" ON draws
  FOR SELECT USING (status = 'published' OR is_admin());

CREATE POLICY "Draws: admin write" ON draws
  FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "Draws: admin update" ON draws
  FOR UPDATE USING (is_admin());

-- DRAW ENTRIES RLS
CREATE POLICY "DrawEntries: read own or admin" ON draw_entries
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "DrawEntries: admin write" ON draw_entries
  FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "DrawEntries: admin update" ON draw_entries
  FOR UPDATE USING (is_admin());

-- WINNER VERIFICATIONS RLS
CREATE POLICY "WinnerVer: read own or admin" ON winner_verifications
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "WinnerVer: insert own" ON winner_verifications
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "WinnerVer: admin update" ON winner_verifications
  FOR UPDATE USING (is_admin());

-- PRIZE POOLS RLS (public read, admin write)
CREATE POLICY "PrizePools: public read" ON prize_pools
  FOR SELECT USING (true);

CREATE POLICY "PrizePools: admin write" ON prize_pools
  FOR INSERT WITH CHECK (is_admin());

CREATE POLICY "PrizePools: admin update" ON prize_pools
  FOR UPDATE USING (is_admin());

-- SUBSCRIPTION EVENTS RLS
CREATE POLICY "SubEvents: read own or admin" ON subscription_events
  FOR SELECT USING (auth.uid() = user_id OR is_admin());

CREATE POLICY "SubEvents: system insert" ON subscription_events
  FOR INSERT WITH CHECK (true);  -- service role handles inserts

-- ============================================================
-- SEED: Default charities
-- ============================================================

INSERT INTO charities (name, description, image_url, website_url, is_featured, upcoming_events)
VALUES
  (
    'Macmillan Cancer Support',
    'Macmillan Cancer Support provides medical, emotional, practical and financial support to people living with cancer, and campaigns for better cancer care.',
    'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=800',
    'https://www.macmillan.org.uk',
    true,
    '[{"title":"Golf Day Fundraiser","date":"2026-05-15","description":"Annual charity golf day raising funds for cancer care"},{"title":"Virtual 5K Run","date":"2026-06-01","description":"Join us virtually to raise awareness"}]'::jsonb
  ),
  (
    'British Heart Foundation',
    'The British Heart Foundation funds groundbreaking research into heart and circulatory disease and care. Together we can beat heartbreak forever.',
    'https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=800',
    'https://www.bhf.org.uk',
    true,
    '[{"title":"Heart Health Walk","date":"2026-04-20","description":"A sponsored walk to raise funds for heart research"},{"title":"Golf Classic","date":"2026-07-10","description":"Annual golf classic tournament"}]'::jsonb
  ),
  (
    'Alzheimer''s Research UK',
    'Alzheimer''s Research UK is the UK''s leading dementia research charity, working to find causes, preventions, treatments and ultimately a cure for dementia.',
    'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800',
    'https://www.alzheimersresearchuk.org',
    false,
    '[{"title":"Memory Walk 2026","date":"2026-09-14","description":"Walk to raise awareness and funds for dementia research"}]'::jsonb
  ),
  (
    'Age UK',
    'Age UK is the country''s largest charity dedicated to helping everyone make the most of later life, providing support, friendship and advice.',
    'https://images.unsplash.com/photo-1522529599102-193c0d76b5b6?w=800',
    'https://www.ageuk.org.uk',
    false,
    '[]'::jsonb
  );
