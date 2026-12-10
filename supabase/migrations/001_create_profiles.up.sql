-- ============================================================
-- TECH BY AFRICA - DATABASE SCHEMA v1.0
-- ============================================================
-- Run these migrations in Supabase SQL Editor in order
-- ============================================================

-- 1. PROFILES TABLE (stores all user profiles by role)
-- ============================================================

-- Main profiles table for all users
create table profiles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null unique,
  email text,
  full_name text,
  role text not null check (role in ('developer', 'client', 'admin')),
  avatar_url text,
  country text,
  city text,
  is_banned boolean default false,
  last_seen_at timestamp with time zone default now(),

  -- Developer-specific fields (nullable)
  headline text,
  bio text check (length(bio) <= 600),
  skills text, -- comma-separated: "React, Node.js, Python"
  languages text check (length(languages) <= 200),
  experience text check (length(experience) <= 50),
  availability text check (length(availability) <= 50),

  -- Trust questions
  years_experience integer,
  team_experience text check (length(team_experience) <= 500),
  problem_solving_style text check (length(problem_solving_style) <= 500),

  -- Contact
  portfolio_url text,
  github_url text,
  linkedin_url text,
  other_url text,

  -- Media
  cv_url text,

  -- Metadata
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Developer profiles (for detailed project management)
create table developer_profiles (
  user_id uuid references auth.users not null primary key,
  user_id_type uuid references auth.users not null,
  name text,
  headline text,
  bio text check (length(bio) <= 600),
  country text,
  city text,
  skills text, -- comma-separated: "React, Node.js, Python"
  experience text check (length(experience) <= 50),
  availability text check (length(availability) <= 50),
  languages text check (length(languages) <= 200),

  -- Contact
  portfolio_url text,
  github_url text,
  linkedin_url text,
  other_url text,

  -- Media
  photo_url text,
  cv_url text,

  -- Publication status
  is_published boolean default false,

  -- Metadata
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Client profiles (for hiring needs)
create table client_profiles (
  user_id uuid references auth.users not null primary key,
  name text,
  organisation text,
  country text,
  city text,

  -- Contact
  portfolio_url text,
  github_url text,
  linkedin_url text,
  other_url text,

  -- Media
  photo_url text,

  -- Publication status
  is_published boolean default false,

  -- Metadata
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 2. PROJECTS TABLE
-- ============================================================

create table projects (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  title text not null check (length(title) <= 100),
  description text check (length(description) <= 500),
  stack text check (length(stack) <= 200),
  live_url text,
  source_url text,
  photo_url text,
  is_published boolean default false,

  -- Metadata
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 3. EDUCATION TABLE
-- ============================================================

create table education (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  institution text not null check (length(institution) <= 100),
  qualification text not null check (length(qualification) <= 100),
  year text check (length(year) <= 4)
);

-- 4. CERTIFICATES TABLE
-- ============================================================

create table certificates (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  name text not null check (length(name) <= 100),
  issuer text,
  year text check (length(year) <= 4)
);

-- 5. CLIENT NEEDS TABLE (for hiring feature)
-- ============================================================

create table client_needs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null unique,
  name text,
  organisation text,
  country text,
  city text,
  project_type text,
  project_details text check (length(project_details) <= 600),
  skills text, -- comma-separated skills needed
  work_type text,
  experience text,
  photo_url text,
  is_published boolean default false,

  -- Metadata
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 6. MATCHES TABLE (client-developer matches)
-- ============================================================

create table matches (
  id uuid primary key default uuid_generate_v4(),
  client_user_id uuid references auth.users not null,
  developer_user_id uuid references auth.users not null,
  project_need_id uuid references client_needs not null,
  score numeric check (score >= 0 and score <= 100),
  status text default 'pending' check (status in ('pending', 'accepted', 'rejected', 'expired')),

  created_at timestamp with time zone default now(),

  constraint unique_match unique (client_user_id, developer_user_id)
);

-- 7. ADMIN USERS TABLE (for moderation)
-- ============================================================

create table admin_users (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null unique,
  role text not null check (role in ('superadmin', 'moderator', 'support')),
  created_at timestamp with time zone default now()
);

-- 8. VERIFICATIONS TABLE (for identity verification)
-- ============================================================

create table verifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null unique,
  type text not null check (type in ('identity', 'portfolio', 'client')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  documents jsonb, -- URLs to uploaded documents
  admin_notes text check (length(admin_notes) <= 1000),
  reviewed_by uuid references auth.users,
  reviewed_at timestamp with time zone,

  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 9. REPORTS TABLE (for moderation of profiles/projects)
-- ============================================================

create table reports (
  id uuid primary key default uuid_generate_v4(),
  reported_by uuid references auth.users,
  reported_user_id uuid references auth.users not null,
  reportable_type text not null check (reportable_type in ('developer_profile', 'client_profile', 'project', 'user')),
  reportable_id uuid, -- ID of the reported item
  reason text not null check (length(reason) <= 500),
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'resolved', 'dismissed')),
  admin_notes text check (length(admin_notes) <= 1000),

  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- 10. MESSAGES TABLE (for client-developer messaging)
-- ============================================================

create table messages (
  id uuid primary key default uuid_generate_v4(),
  sender_id uuid references auth.users not null,
  recipient_id uuid references auth.users not null,
  content text not null check (length(content) <= 10000),
  read boolean default false,
  match_id uuid references matches,

  created_at timestamp with time zone default now()
);

-- 11. FUNCTION: admin_get_stats
-- ============================================================

create or replace function public.admin_get_stats()
returns jsonb
language sql
as $$
  select jsonb_build_object(
    'total_users', (select count(*) from profiles),
    'total_developers', (select count(*) from profiles where role = 'developer'),
    'total_clients', (select count(*) from profiles where role = 'client'),
    'total_admins', (select count(*) from profiles where role = 'admin'),
    'banned_users', (select count(*) from profiles where is_banned = true),
    'published_developers', (select count(*) from developer_profiles where is_published = true),
    'published_clients', (select count(*) from client_profiles where is_published = true),
    'pending_dev_verifications', (select count(*) from verifications where type = 'identity' and status = 'pending'),
    'pending_client_verifications', (select count(*) from verifications where type = 'client' and status = 'pending'),
    'total_projects', (select count(*) from projects),
    'total_client_needs', (select count(*) from client_needs),
    'total_matches', (select count(*) from matches),
    'pending_matches', (select count(*) from matches where status = 'pending'),
    'accepted_matches', (select count(*) from matches where status = 'accepted'),
    'total_messages', (select count(*) from messages),
    'unread_notifications', 0
  )::jsonb;
$$;

-- Grant execute permission on function
grant execute on function admin_get_stats() to postgres, anon, authenticated;