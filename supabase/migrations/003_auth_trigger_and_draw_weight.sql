-- ============================================================
-- Migration 003: Auth trigger for auto-creating public.users
--                + weight_direction for algorithmic draws
-- ============================================================

-- Add weight_direction to draws table for algorithmic draw mode
ALTER TABLE draws ADD COLUMN IF NOT EXISTS weight_direction text
  CHECK (weight_direction IN ('most_frequent', 'least_frequent'));

-- ============================================================
-- AUTH TRIGGER: Auto-create public.users on auth signup
-- ============================================================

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
