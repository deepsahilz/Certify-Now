-- ============================================================
-- RLS Policies for Supabase Storage Bucket: certify-now
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================================

-- 1. Users can upload their own files (assets + previews)
CREATE POLICY "Users can upload their own files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'certify-now'
  AND (storage.foldername(name))[1] IN ('template-assets', 'template-previews')
  AND (storage.foldername(name))[2] = auth.uid()::text
);

-- 2. Users can read their own private assets (PDFs)
CREATE POLICY "Users can read their own assets"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'certify-now'
  AND (storage.foldername(name))[1] = 'template-assets'
  AND (storage.foldername(name))[2] = auth.uid()::text
);

-- 3. Public can read preview images (PNG thumbnails)
CREATE POLICY "Public can read template previews"
ON storage.objects
FOR SELECT
TO public
USING (
  bucket_id = 'certify-now'
  AND (storage.foldername(name))[1] = 'template-previews'
);

-- 4. Users can delete their own files
CREATE POLICY "Users can delete their own files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'certify-now'
  AND (storage.foldername(name))[2] = auth.uid()::text
);

-- 5. Users can overwrite their own files (required for upsert)
CREATE POLICY "Users can update their own files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'certify-now'
  AND (storage.foldername(name))[2] = auth.uid()::text
);
