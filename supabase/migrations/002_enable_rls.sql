-- ============================================================
-- TECH BY AFRICA - ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================
-- Run this AFTER the tables are created
-- ============================================================

-- Enable RLS on all tables
alter table profiles enable row level security;
alter table developer_profiles enable row level security;
alter table client_profiles enable row level security;
alter table projects enable row level security;
alter table education enable row level security;
alter table certificates enable row level security;
alter table client_needs enable row level security;
alter table matches enable row level security;
alter table admin_users enable row level security;
alter table verifications enable row level security;
alter table reports enable row level security;
alter table messages enable row level security;

-- ============================================================
-- PROFILES RLS POLICIES
-- ============================================================

-- Users can read all profiles (public directory)
create policy "profiles can read all"
  on profiles
  for select
  using (true);

-- Users can create their own profile
create policy "users can create profile"
  on profiles
  for insert
  with check (auth.uid() = user_id);

-- Users can update their own profile
create policy "users can update own profile"
  on profiles
  for update
  using (auth.uid() = user_id);

-- Users can delete their own profile
create policy "users can delete own profile"
  on profiles
  for delete
  using (auth.uid() = user_id);

-- Admins can update any profile (for moderation)
create policy "admins can update any profile"
  on profiles
  for update
  using (
    exists (
      select 1
      from admin_users a
      where a.user_id = auth.uid()
    )
  );

-- Admins can view banned status
create policy "admins can view profile status"
  on profiles
  for select
  using (
    exists (
      select 1
      from admin_users a
      where a.user_id = auth.uid()
    )
  );

-- ============================================================
-- DEVELOPER PROFILES RLS POLICIES
-- ============================================================

-- Users can read all developer profiles (public directory)
create policy "developers can read all profiles"
  on developer_profiles
  for select
  using (true);

-- Users can create their own profile
create policy "users can create developer profile"
  on developer_profiles
  for insert
  with check (auth.uid() = user_id);

-- Users can update their own profile
create policy "users can update own developer profile"
  on developer_profiles
  for update
  using (auth.uid() = user_id);

-- Users can delete their own profile
create policy "users can delete own developer profile"
  on developer_profiles
  for delete
  using (auth.uid() = user_id);

-- ============================================================
-- CLIENT PROFILES RLS POLICIES
-- ============================================================

-- Users can read all client profiles (public directory)
create policy "clients can read all profiles"
  on client_profiles
  for select
  using (true);

-- Users can create their own profile
create policy "users can create client profile"
  on client_profiles
  for insert
  with check (auth.uid() = user_id);

-- Users can update their own profile
create policy "users can update own client profile"
  on client_profiles
  for update
  using (auth.uid() = user_id);

-- Users can delete their own profile
create policy "users can delete own client profile"
  on client_profiles
  for delete
  using (auth.uid() = user_id);

-- ============================================================
-- PROJECTS RLS POLICIES
-- ============================================================

-- Users can read all projects
create policy "users can read all projects"
  on projects
  for select
  using (true);

-- Users can create projects
create policy "users can create projects"
  on projects
  for insert
  with check (auth.uid() = user_id);

-- Users can update their own projects
create policy "users can update own projects"
  on projects
  for update
  using (auth.uid() = user_id);

-- Users can delete their own projects
create policy "users can delete own projects"
  on projects
  for delete
  using (auth.uid() = user_id);

-- ============================================================
-- EDUCATION RLS POLICIES
-- ============================================================

create policy "users can CRUD education"
  on education
  for all
  using (auth.uid() = user_id);

-- ============================================================
-- CERTIFICATES RLS POLICIES
-- ============================================================

create policy "users can CRUD certificates"
  on certificates
  for all
  using (auth.uid() = user_id);

-- ============================================================
-- CLIENT NEEDS RLS POLICIES
-- ============================================================

-- Users can read all client needs
create policy "users can read all client needs"
  on client_needs
  for select
  using (true);

-- Users can create/update/delete their own needs
create policy "users can manage own client needs"
  on client_needs
  for all
  using (auth.uid() = user_id);

-- ============================================================
-- MATCHES RLS POLICIES
-- ============================================================

-- Users can read relevant matches (to see their matches)
create policy "users can read relevant matches"
  on matches
  for select
  using (auth.uid() = client_user_id or auth.uid() = developer_user_id);

-- Clients can create matches (when hiring)
create policy "clients can create matches"
  on matches
  for insert
  with check (auth.uid() = client_user_id);

-- ============================================================
-- ADMIN USERS RLS POLICIES
-- ============================================================

-- Only authenticated users can read admin info
create policy "authenticated admins can read"
  on admin_users
  for select
  using (auth.role() = 'authenticated');

-- Superadmin only: create admin users
create policy "superadmin can create admin users"
  on admin_users
  for insert
  with check (
    exists (
      select 1
      from admin_users a
      where a.user_id = auth.uid()
      and a.role = 'superadmin'
    )
  );

-- Admins can update admin users
create policy "admins can update admin users"
  on admin_users
  for update
  using (
    auth.uid() = user_id or
    exists (
      select 1
      from admin_users a
      where a.user_id = auth.uid()
      and a.role = 'superadmin'
    )
  );

-- ============================================================
-- VERIFICATIONS RLS POLICIES
-- ============================================================

-- Users can create/update their own verification
create policy "users can manage own verification"
  on verifications
  for all
  using (auth.uid() = user_id);

-- Admins can read all verifications
create policy "admins can read all verifications"
  on verifications
  for select
  using (
    exists (
      select 1
      from admin_users a
      where a.user_id = auth.uid()
    )
  );

-- Admins can update verification status
create policy "admins can update verifications"
  on verifications
  for update
  using (
    exists (
      select 1
      from admin_users a
      where a.user_id = auth.uid()
    )
  );

-- ============================================================
-- REPORTS RLS POLICIES
-- ============================================================

-- Authenticated users can create reports
create policy "authenticated users can create reports"
  on reports
  for insert
  with check (auth.role() = 'authenticated');

-- Users can read their own reports
create policy "users can read own reports"
  on reports
  for select
  using (auth.uid() = reported_by or auth.uid() = reported_user_id);

-- Admins can read all reports
create policy "admins can read all reports"
  on reports
  for select
  using (
    exists (
      select 1
      from admin_users a
      where a.user_id = auth.uid()
    )
  );

-- Admins can update report status
create policy "admins can update reports"
  on reports
  for update
  using (
    exists (
      select 1
      from admin_users a
      where a.user_id = auth.uid()
    )
  );

-- ============================================================
-- MESSAGES RLS POLICIES
-- ============================================================

-- Users can read messages they're involved in
create policy "users can read relevant messages"
  on messages
  for select
  using (auth.uid() = sender_id or auth.uid() = recipient_id);

-- Users can create messages
create policy "users can create messages"
  on messages
  for insert
  with check (auth.uid() = sender_id);

-- Users can update their own messages
create policy "users can update own messages"
  on messages
  for update
  using (auth.uid() = sender_id);

-- Users can delete their own messages
create policy "users can delete own messages"
  on messages
  for delete
  using (auth.uid() = sender_id);

-- Users can mark messages as read
create policy "users can mark messages read"
  on messages
  for update
  using (auth.uid() = recipient_id);