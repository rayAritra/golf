-- ============================================================
-- Migration 002: Supabase Storage Buckets
-- ============================================================

-- Create storage bucket for winner proof screenshots
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'winner-proofs',
  'winner-proofs',
  false,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
);

-- Storage RLS: users can upload their own proofs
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

-- Charity images bucket (public)
INSERT INTO storage.buckets (id, name, public)
VALUES ('charity-images', 'charity-images', true);

CREATE POLICY "Charity images: public read"
ON storage.objects FOR SELECT
USING (bucket_id = 'charity-images');

CREATE POLICY "Charity images: admin upload"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'charity-images'
  AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
);
