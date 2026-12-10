-- ============================================================
-- TECH BY AFRICA - SUPABASE STORAGE BUCKETS
-- ============================================================
-- Run this in Supabase SQL Editor to create storage buckets
-- ============================================================

-- Create Storage buckets
-- These will be empty initially - policies are applied separately

-- Main buckets for user uploads
storage.buckets.new(
  name: 'avatars',
  public: true,  -- Public avatars
  guest_allowed: false  -- Only authenticated users
);

storage.buckets.new(
  name: 'cvs',
  public: false,  -- Private PDFs
  guest_allowed: false
);

storage.buckets.new(
  name: 'documents',
  public: false,  -- Private certificates
  guest_allowed: false
);

-- ============================================================
-- STORAGE POLICIES (Apply after bucket creation)
-- ============================================================

-- AVATARS: Public read, authenticated upload/update
-- Users can read all avatars
create policy "avatars public read"
  on storage.objects for select
  using (bucket_id = 'avatars');

-- Users can insert (upload) their own avatar
create policy "avatars users can insert"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and auth.uid() is not null
  );

-- Users can update/delete their own avatar
create policy "avatars users can update/delete"
  on storage.objects for update, delete
  using (
    bucket_id = 'avatars'
    and auth.uid() is not null
    and (storage.folder_name(1))::text = auth.uid()::text
  );

-- CVS BUCKET: Private PDFs (only owner and admins can access)
create policy "cvs users can manage own"
  on storage.objects for all
  using (
    bucket_id = 'cvs'
    and auth.uid() is not null
    and (storage.folder_name(1))::text = auth.uid()::text
  );

-- Administrators can read all CVS files
create policy "cvs admins can read"
  on storage.objects for select
  using (
    bucket_id = 'cvs'
    and exists (
      select 1
      from admin_users a
      where a.user_id = auth.uid()
    )
  );

-- DOCUMENTS: Private certificates (similar to CVS)
create policy "documents users can manage own"
  on storage.objects for all
  using (
    bucket_id = 'documents'
    and auth.uid() is not null
    and (storage.folder_name(1))::text = auth.uid()::text
  );

-- ============================================================
-- FILE PATH CONVENTION
-- ============================================================
--
-- Use the following paths when uploading:
--
-- Avatar: avatars/{user_id}/{filename}
--   Example: avatars/abc123/photo.jpg
--
-- CV: cvs/{user_id}/{filename}
--   Example: cvs/abc123/cv.pdf
--
-- Document: documents/{user_id}/{filename}
--   Example: documents/abc123/certificate.png
--
-- ============================================================