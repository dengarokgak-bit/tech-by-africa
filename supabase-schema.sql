-- ============================================================================
-- TECH BY AFRICA - Complete Supabase Database Schema
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- ENUMS (for type safety and consistency)
-- ============================================================================

CREATE TYPE user_role AS ENUM ('developer', 'client', 'admin');
CREATE TYPE experience_level AS ENUM ('junior', 'mid', 'senior', 'lead', 'any');
CREATE TYPE availability_status AS ENUM ('available', 'busy', 'unavailable');
CREATE TYPE project_type AS ENUM ('web_app', 'mobile_app', 'backend_api', 'ai_ml', 'devops', 'design', 'other');
CREATE TYPE work_arrangement AS ENUM ('remote', 'hybrid', 'onsite', 'any');
CREATE TYPE match_status AS ENUM ('pending', 'accepted', 'declined', 'completed');
CREATE TYPE verification_status AS ENUM ('unverified', 'pending', 'verified', 'rejected');

-- ============================================================================
-- CORE TABLES
-- ============================================================================

-- 1. Extended user profiles (links to auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role NOT NULL DEFAULT 'developer',
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    country TEXT,
    city TEXT,
    timezone TEXT DEFAULT 'Africa/Nairobi',
    locale TEXT DEFAULT 'en',
    is_banned BOOLEAN DEFAULT FALSE,
    ban_reason TEXT,
    banned_at TIMESTAMPTZ,
    banned_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_seen_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Developer-specific profile data
CREATE TABLE public.developer_profiles (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    headline TEXT,
    bio TEXT,
    skills TEXT[] DEFAULT '{}',
    experience experience_level,
    availability availability_status DEFAULT 'available',
    languages TEXT[] DEFAULT '{}',
    hourly_rate_min INTEGER, -- in USD cents
    hourly_rate_max INTEGER, -- in USD cents
    currency TEXT DEFAULT 'USD',
    github_url TEXT,
    linkedin_url TEXT,
    twitter_url TEXT,
    portfolio_url TEXT,
    cv_url TEXT, -- Supabase Storage path
    verification_status verification_status DEFAULT 'unverified',
    verification_notes TEXT,
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES auth.users(id),
    profile_completeness INTEGER DEFAULT 0, -- 0-100
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Client-specific profile data
CREATE TABLE public.client_profiles (
    user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
    company_name TEXT,
    company_website TEXT,
    company_size TEXT, -- '1-10', '11-50', '51-200', '201-500', '500+'
    industry TEXT,
    bio TEXT,
    verification_status verification_status DEFAULT 'unverified',
    verification_notes TEXT,
    verified_at TIMESTAMPTZ,
    verified_by UUID REFERENCES auth.users(id),
    profile_completeness INTEGER DEFAULT 0,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Developer projects/portfolio
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    stack TEXT[] DEFAULT '{}',
    live_url TEXT,
    source_url TEXT,
    image_url TEXT, -- Supabase Storage path
    is_featured BOOLEAN DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Education entries
CREATE TABLE public.education (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    institution TEXT NOT NULL,
    qualification TEXT,
    field_of_study TEXT,
    year INTEGER,
    is_current BOOLEAN DEFAULT FALSE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Certificates/achievements
CREATE TABLE public.certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    issuer TEXT,
    year INTEGER,
    credential_url TEXT,
    credential_id TEXT,
    image_url TEXT, -- Supabase Storage path
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Client hiring needs
CREATE TABLE public.client_needs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    project_type project_type NOT NULL,
    details TEXT,
    skills TEXT[] DEFAULT '{}',
    work_type work_arrangement,
    experience_level experience_level DEFAULT 'any',
    budget_min INTEGER, -- in USD cents
    budget_max INTEGER, -- in USD cents
    currency TEXT DEFAULT 'USD',
    timeline TEXT, -- e.g., '1 month', '3 months', 'ongoing'
    is_active BOOLEAN DEFAULT TRUE,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Matches/connections between clients and developers
CREATE TABLE public.matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    developer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    client_need_id UUID REFERENCES public.client_needs(id) ON DELETE SET NULL,
    match_score INTEGER, -- 0-100
    status match_status DEFAULT 'pending',
    initiated_by UUID REFERENCES auth.users(id), -- who initiated
    message TEXT, -- initial message
    responded_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(client_id, developer_id, client_need_id)
);

-- 9. Messages (for match communication)
CREATE TABLE public.messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Reviews/ratings
CREATE TABLE public.reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    reviewee_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title TEXT,
    content TEXT,
    is_public BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(match_id, reviewer_id)
);

-- 11. Saved/bookmarked items
CREATE TABLE public.saved_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    item_type TEXT NOT NULL CHECK (item_type IN ('developer', 'client_need', 'project')),
    item_id UUID NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, item_type, item_id)
);

-- 12. Notifications
CREATE TABLE public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL, -- 'match_request', 'match_accepted', 'message', 'review', 'verification'
    title TEXT NOT NULL,
    content TEXT,
    reference_id UUID, -- match_id, message_id, etc.
    reference_type TEXT, -- 'match', 'message', 'review'
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. Audit log for admin actions
CREATE TABLE public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL, -- 'ban_user', 'unban_user', 'verify_profile', 'reject_verification', 'delete_content'
    target_type TEXT NOT NULL, -- 'user', 'profile', 'project', 'client_need', 'match'
    target_id UUID NOT NULL,
    reason TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. Site settings (key-value store for admin-configurable settings)
CREATE TABLE public.site_settings (
    key TEXT PRIMARY KEY,
    value JSONB NOT NULL,
    description TEXT,
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    updated_by UUID REFERENCES auth.users(id)
);

-- ============================================================================
-- INDEXES FOR PERFORMANCE
-- ============================================================================

-- Profiles
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_country ON public.profiles(country);
CREATE INDEX idx_profiles_banned ON public.profiles(is_banned);
CREATE INDEX idx_profiles_last_seen ON public.profiles(last_seen_at DESC);

-- Developer profiles
CREATE INDEX idx_dev_profiles_experience ON public.developer_profiles(experience);
CREATE INDEX idx_dev_profiles_availability ON public.developer_profiles(availability);
CREATE INDEX idx_dev_profiles_published ON public.developer_profiles(is_published);
CREATE INDEX idx_dev_profiles_skills ON public.developer_profiles USING GIN(skills);
CREATE INDEX idx_dev_profiles_completeness ON public.developer_profiles(profile_completeness DESC);

-- Client profiles
CREATE INDEX idx_client_profiles_published ON public.client_profiles(is_published);
CREATE INDEX idx_client_profiles_industry ON public.client_profiles(industry);

-- Projects
CREATE INDEX idx_projects_user ON public.projects(user_id);
CREATE INDEX idx_projects_featured ON public.projects(is_featured) WHERE is_featured = TRUE;

-- Client needs
CREATE INDEX idx_client_needs_user ON public.client_needs(user_id);
CREATE INDEX idx_client_needs_active ON public.client_needs(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_client_needs_published ON public.client_needs(is_published) WHERE is_published = TRUE;
CREATE INDEX idx_client_needs_type ON public.client_needs(project_type);
CREATE INDEX idx_client_needs_skills ON public.client_needs USING GIN(skills);

-- Matches
CREATE INDEX idx_matches_client ON public.matches(client_id);
CREATE INDEX idx_matches_developer ON public.matches(developer_id);
CREATE INDEX idx_matches_status ON public.matches(status);
CREATE INDEX idx_matches_need ON public.matches(client_need_id);

-- Messages
CREATE INDEX idx_messages_match ON public.messages(match_id);
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_unread ON public.messages(match_id, is_read) WHERE is_read = FALSE;

-- Notifications
CREATE INDEX idx_notifications_user ON public.notifications(user_id);
CREATE INDEX idx_notifications_unread ON public.notifications(user_id, is_read) WHERE is_read = FALSE;

-- Audit logs
CREATE INDEX idx_audit_logs_admin ON public.audit_logs(admin_id);
CREATE INDEX idx_audit_logs_target ON public.audit_logs(target_type, target_id);
CREATE INDEX idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.developer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Helper: Current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper: Current user owns the resource
CREATE OR REPLACE FUNCTION public.is_owner(target_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN auth.uid() = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- PROFILES POLICIES
-- ============================================================================

-- Everyone can view published profiles
CREATE POLICY "Published profiles are viewable by everyone"
ON public.profiles FOR SELECT
USING (
    (role = 'developer' AND EXISTS (
        SELECT 1 FROM public.developer_profiles dp
        WHERE dp.user_id = profiles.id AND dp.is_published = TRUE
    ))
    OR (role = 'client' AND EXISTS (
        SELECT 1 FROM public.client_profiles cp
        WHERE cp.user_id = profiles.id AND cp.is_published = TRUE
    ))
    OR auth.uid() = id
    OR public.is_admin()
);

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
ON public.profiles FOR SELECT
USING (auth.uid() = id);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT
USING (public.is_admin());

-- Users can update their own profile (basic fields)
CREATE POLICY "Users can update own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Admins can update any profile (ban, etc.)
CREATE POLICY "Admins can update any profile"
ON public.profiles FOR UPDATE
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- DEVELOPER PROFILES POLICIES
-- ============================================================================

CREATE POLICY "Published developer profiles viewable"
ON public.developer_profiles FOR SELECT
USING (
    is_published = TRUE
    OR auth.uid() = user_id
    OR public.is_admin()
);

CREATE POLICY "Users manage own developer profile"
ON public.developer_profiles FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage all developer profiles"
ON public.developer_profiles FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- CLIENT PROFILES POLICIES
-- ============================================================================

CREATE POLICY "Published client profiles viewable"
ON public.client_profiles FOR SELECT
USING (
    is_published = TRUE
    OR auth.uid() = user_id
    OR public.is_admin()
);

CREATE POLICY "Users manage own client profile"
ON public.client_profiles FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage all client profiles"
ON public.client_profiles FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- PROJECTS POLICIES
-- ============================================================================

CREATE POLICY "Projects viewable if profile published or owner"
ON public.projects FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.developer_profiles dp
        WHERE dp.user_id = projects.user_id AND dp.is_published = TRUE
    )
    OR auth.uid() = user_id
    OR public.is_admin()
);

CREATE POLICY "Users manage own projects"
ON public.projects FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage all projects"
ON public.projects FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- EDUCATION POLICIES
-- ============================================================================

CREATE POLICY "Education viewable if profile published or owner"
ON public.education FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.developer_profiles dp
        WHERE dp.user_id = education.user_id AND dp.is_published = TRUE
    )
    OR auth.uid() = user_id
    OR public.is_admin()
);

CREATE POLICY "Users manage own education"
ON public.education FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage all education"
ON public.education FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- CERTIFICATES POLICIES
-- ============================================================================

CREATE POLICY "Certificates viewable if profile published or owner"
ON public.certificates FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.developer_profiles dp
        WHERE dp.user_id = certificates.user_id AND dp.is_published = TRUE
    )
    OR auth.uid() = user_id
    OR public.is_admin()
);

CREATE POLICY "Users manage own certificates"
ON public.certificates FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage all certificates"
ON public.certificates FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- CLIENT NEEDS POLICIES
-- ============================================================================

CREATE POLICY "Published client needs viewable"
ON public.client_needs FOR SELECT
USING (
    is_published = TRUE
    OR auth.uid() = user_id
    OR public.is_admin()
);

CREATE POLICY "Users manage own client needs"
ON public.client_needs FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins manage all client needs"
ON public.client_needs FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- MATCHES POLICIES
-- ============================================================================

CREATE POLICY "Participants can view matches"
ON public.matches FOR SELECT
USING (
    auth.uid() = client_id
    OR auth.uid() = developer_id
    OR public.is_admin()
);

CREATE POLICY "Clients can create matches"
ON public.matches FOR INSERT
WITH CHECK (
    auth.uid() = client_id
    AND EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = auth.uid() AND p.role = 'client'
    )
);

CREATE POLICY "Participants can update match status"
ON public.matches FOR UPDATE
USING (
    auth.uid() = client_id
    OR auth.uid() = developer_id
    OR public.is_admin()
)
WITH CHECK (
    auth.uid() = client_id
    OR auth.uid() = developer_id
    OR public.is_admin()
);

CREATE POLICY "Admins manage all matches"
ON public.matches FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- MESSAGES POLICIES
-- ============================================================================

CREATE POLICY "Participants can view messages"
ON public.messages FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM public.matches m
        WHERE m.id = messages.match_id
        AND (m.client_id = auth.uid() OR m.developer_id = auth.uid())
    )
    OR public.is_admin()
);

CREATE POLICY "Participants can send messages"
ON public.messages FOR INSERT
WITH CHECK (
    auth.uid() = sender_id
    AND EXISTS (
        SELECT 1 FROM public.matches m
        WHERE m.id = match_id
        AND (m.client_id = auth.uid() OR m.developer_id = auth.uid())
        AND m.status IN ('accepted', 'pending')
    )
);

CREATE POLICY "Admins manage all messages"
ON public.messages FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- REVIEWS POLICIES
-- ============================================================================

CREATE POLICY "Public reviews viewable"
ON public.reviews FOR SELECT
USING (is_public = TRUE OR auth.uid() = reviewer_id OR auth.uid() = reviewee_id OR public.is_admin());

CREATE POLICY "Participants can create reviews"
ON public.reviews FOR INSERT
WITH CHECK (
    auth.uid() = reviewer_id
    AND EXISTS (
        SELECT 1 FROM public.matches m
        WHERE m.id = match_id
        AND (m.client_id = auth.uid() OR m.developer_id = auth.uid())
        AND m.status = 'completed'
    )
);

CREATE POLICY "Admins manage all reviews"
ON public.reviews FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- SAVED ITEMS POLICIES
-- ============================================================================

CREATE POLICY "Users manage own saved items"
ON public.saved_items FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins view all saved items"
ON public.saved_items FOR SELECT
USING (public.is_admin());

-- ============================================================================
-- NOTIFICATIONS POLICIES
-- ============================================================================

CREATE POLICY "Users view own notifications"
ON public.notifications FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users update own notifications (mark read)"
ON public.notifications FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "System can insert notifications"
ON public.notifications FOR INSERT
WITH CHECK (TRUE); -- Handled by triggers/functions

CREATE POLICY "Admins view all notifications"
ON public.notifications FOR SELECT
USING (public.is_admin());

-- ============================================================================
-- AUDIT LOGS POLICIES
-- ============================================================================

CREATE POLICY "Admins manage audit logs"
ON public.audit_logs FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- SITE SETTINGS POLICIES
-- ============================================================================

CREATE POLICY "Everyone can view site settings"
ON public.site_settings FOR SELECT
USING (TRUE);

CREATE POLICY "Admins manage site settings"
ON public.site_settings FOR ALL
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ============================================================================
-- TRIGGERS & FUNCTIONS
-- ============================================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to all tables with updated_at
CREATE TRIGGER trigger_profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_developer_profiles_updated_at
    BEFORE UPDATE ON public.developer_profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_client_profiles_updated_at
    BEFORE UPDATE ON public.client_profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_projects_updated_at
    BEFORE UPDATE ON public.projects
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_education_updated_at
    BEFORE UPDATE ON public.education
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_certificates_updated_at
    BEFORE UPDATE ON public.certificates
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_client_needs_updated_at
    BEFORE UPDATE ON public.client_needs
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_matches_updated_at
    BEFORE UPDATE ON public.matches
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER trigger_site_settings_updated_at
    BEFORE UPDATE ON public.site_settings
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, role, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'role', 'developer')::user_role,
        NEW.email,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url'
    );

    -- Create role-specific profile
    IF COALESCE(NEW.raw_user_meta_data->>'role', 'developer') = 'developer' THEN
        INSERT INTO public.developer_profiles (user_id) VALUES (NEW.id);
    ELSE
        INSERT INTO public.client_profiles (user_id) VALUES (NEW.id);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_new_user
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update last_seen_at on auth
CREATE OR REPLACE FUNCTION public.update_last_seen()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.profiles
    SET last_seen_at = NOW()
    WHERE id = auth.uid();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Calculate profile completeness
CREATE OR REPLACE FUNCTION public.calculate_dev_profile_completeness()
RETURNS TRIGGER AS $$
DECLARE
    completeness INTEGER := 0;
BEGIN
    -- Basic fields (40%)
    IF NEW.headline IS NOT NULL AND NEW.headline != '' THEN completeness := completeness + 10; END IF;
    IF NEW.bio IS NOT NULL AND NEW.bio != '' THEN completeness := completeness + 10; END IF;
    IF NEW.skills IS NOT NULL AND array_length(NEW.skills, 1) > 0 THEN completeness := completeness + 10; END IF;
    IF NEW.experience IS NOT NULL THEN completeness := completeness + 10; END IF;

    -- Location (10%)
    IF NEW.country IS NOT NULL AND NEW.country != '' THEN completeness := completeness + 5; END IF;
    IF NEW.city IS NOT NULL AND NEW.city != '' THEN completeness := completeness + 5; END IF;

    -- Projects (20%)
    IF EXISTS (SELECT 1 FROM public.projects WHERE user_id = NEW.user_id) THEN completeness := completeness + 20; END IF;

    -- Education (10%)
    IF EXISTS (SELECT 1 FROM public.education WHERE user_id = NEW.user_id) THEN completeness := completeness + 10; END IF;

    -- Certificates (10%)
    IF EXISTS (SELECT 1 FROM public.certificates WHERE user_id = NEW.user_id) THEN completeness := completeness + 10; END IF;

    -- Social links (10%)
    IF NEW.github_url IS NOT NULL OR NEW.linkedin_url IS NOT NULL OR NEW.twitter_url IS NOT NULL OR NEW.portfolio_url IS NOT NULL THEN
        completeness := completeness + 10;
    END IF;

    NEW.profile_completeness := LEAST(completeness, 100);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_calculate_dev_completeness
    BEFORE INSERT OR UPDATE ON public.developer_profiles
    FOR EACH ROW EXECUTE FUNCTION public.calculate_dev_profile_completeness();

-- Calculate client profile completeness
CREATE OR REPLACE FUNCTION public.calculate_client_profile_completeness()
RETURNS TRIGGER AS $$
DECLARE
    completeness INTEGER := 0;
BEGIN
    IF NEW.company_name IS NOT NULL AND NEW.company_name != '' THEN completeness := completeness + 20; END IF;
    IF NEW.bio IS NOT NULL AND NEW.bio != '' THEN completeness := completeness + 20; END IF;
    IF NEW.company_website IS NOT NULL AND NEW.company_website != '' THEN completeness := completeness + 10; END IF;
    IF NEW.industry IS NOT NULL AND NEW.industry != '' THEN completeness := completeness + 10; END IF;
    IF NEW.company_size IS NOT NULL THEN completeness := completeness + 10; END IF;
    IF EXISTS (SELECT 1 FROM public.client_needs WHERE user_id = NEW.user_id AND is_active = TRUE) THEN completeness := completeness + 30; END IF;

    NEW.profile_completeness := LEAST(completeness, 100);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_calculate_client_completeness
    BEFORE INSERT OR UPDATE ON public.client_profiles
    FOR EACH ROW EXECUTE FUNCTION public.calculate_client_profile_completeness();

-- Create notification on new match
CREATE OR REPLACE FUNCTION public.notify_new_match()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'pending' THEN
        INSERT INTO public.notifications (user_id, type, title, content, reference_id, reference_type)
        VALUES (
            NEW.developer_id,
            'match_request',
            'New project opportunity',
            'A client is interested in working with you!',
            NEW.id,
            'match'
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_notify_new_match
    AFTER INSERT ON public.matches
    FOR EACH ROW EXECUTE FUNCTION public.notify_new_match();

-- Create notification on match status change
CREATE OR REPLACE FUNCTION public.notify_match_status()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status != NEW.status THEN
        IF NEW.status = 'accepted' THEN
            INSERT INTO public.notifications (user_id, type, title, content, reference_id, reference_type)
            VALUES (
                NEW.client_id,
                'match_accepted',
                'Match accepted!',
                'The developer accepted your project request.',
                NEW.id,
                'match'
            );
        ELSIF NEW.status = 'declined' THEN
            INSERT INTO public.notifications (user_id, type, title, content, reference_id, reference_type)
            VALUES (
                NEW.client_id,
                'match_declined',
                'Match declined',
                'The developer declined your project request.',
                NEW.id,
                'match'
            );
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_notify_match_status
    AFTER UPDATE ON public.matches
    FOR EACH ROW EXECUTE FUNCTION public.notify_match_status();

-- Create notification on new message
CREATE OR REPLACE FUNCTION public.notify_new_message()
RETURNS TRIGGER AS $$
DECLARE
    recipient_id UUID;
BEGIN
    SELECT CASE
        WHEN sender_id = client_id THEN developer_id
        ELSE client_id
    END INTO recipient_id
    FROM public.matches
    WHERE id = NEW.match_id;

    INSERT INTO public.notifications (user_id, type, title, content, reference_id, reference_type)
    VALUES (
        recipient_id,
        'message',
        'New message',
        'You have a new message.',
        NEW.match_id,
        'match'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trigger_notify_new_message
    AFTER INSERT ON public.messages
    FOR EACH ROW EXECUTE FUNCTION public.notify_new_message();

-- Log admin actions
CREATE OR REPLACE FUNCTION public.log_admin_action()
RETURNS TRIGGER AS $$
BEGIN
    -- This is called manually from admin functions
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- STORAGE BUCKETS (Run in Supabase Dashboard → Storage)
-- ============================================================================
/*
Create these buckets manually in Supabase Dashboard → Storage → New Bucket:

1. avatars (public)
   - Public: true
   - File size limit: 2MB
   - Allowed MIME types: image/*

2. cvs (private)
   - Public: false
   - File size limit: 5MB
   - Allowed MIME types: application/pdf, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document

3. project-images (public)
   - Public: true
   - File size limit: 5MB
   - Allowed MIME types: image/*

4. certificates (private)
   - Public: false
   - File size limit: 5MB
   - Allowed MIME types: application/pdf, image/*

5. documents (private)
   - Public: false
   - File size limit: 10MB
   - Allowed MIME types: application/pdf, image/*, application/msword, application/vnd.openxmlformats-officedocument.wordprocessingml.document
*/

-- ============================================================================
-- STORAGE POLICIES (Run after creating buckets)
-- ============================================================================

-- Avatars: Public read, authenticated users can upload their own
CREATE POLICY "Avatars are publicly readable" ON storage.objects
FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users can upload own avatar" ON storage.objects
FOR INSERT WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update own avatar" ON storage.objects
FOR UPDATE USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own avatar" ON storage.objects
FOR DELETE USING (
    bucket_id = 'avatars'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

-- CVs: Private, only owner and admins
CREATE POLICY "Users can manage own CVs" ON storage.objects
FOR ALL USING (
    bucket_id = 'cvs'
    AND auth.uid()::text = (storage.foldername(name))[1]
) WITH CHECK (
    bucket_id = 'cvs'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can manage all CVs" ON storage.objects
FOR ALL USING (
    bucket_id = 'cvs'
    AND public.is_admin()
) WITH CHECK (
    bucket_id = 'cvs'
    AND public.is_admin()
);

-- Project images: Public read, owner write
CREATE POLICY "Project images are publicly readable" ON storage.objects
FOR SELECT USING (bucket_id = 'project-images');

CREATE POLICY "Users can manage own project images" ON storage.objects
FOR ALL USING (
    bucket_id = 'project-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
) WITH CHECK (
    bucket_id = 'project-images'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can manage all project images" ON storage.objects
FOR ALL USING (
    bucket_id = 'project-images'
    AND public.is_admin()
) WITH CHECK (
    bucket_id = 'project-images'
    AND public.is_admin()
);

-- Certificates: Private, owner and admins
CREATE POLICY "Users can manage own certificates" ON storage.objects
FOR ALL USING (
    bucket_id = 'certificates'
    AND auth.uid()::text = (storage.foldername(name))[1]
) WITH CHECK (
    bucket_id = 'certificates'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can manage all certificates" ON storage.objects
FOR ALL USING (
    bucket_id = 'certificates'
    AND public.is_admin()
) WITH CHECK (
    bucket_id = 'certificates'
    AND public.is_admin()
);

-- Documents: Private, owner and admins
CREATE POLICY "Users can manage own documents" ON storage.objects
FOR ALL USING (
    bucket_id = 'documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
) WITH CHECK (
    bucket_id = 'documents'
    AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can manage all documents" ON storage.objects
FOR ALL USING (
    bucket_id = 'documents'
    AND public.is_admin()
) WITH CHECK (
    bucket_id = 'documents'
    AND public.is_admin()
);

-- ============================================================================
-- INITIAL SITE SETTINGS
-- ============================================================================

INSERT INTO public.site_settings (key, value, description) VALUES
('site_name', '"TECH BY AFRICA"', 'Site name displayed in header'),
('site_tagline', '"Africa''s Technology Network"', 'Site tagline'),
('max_profile_photo_size_mb', '2', 'Max profile photo size in MB'),
('max_cv_size_mb', '5', 'Max CV file size in MB'),
('max_project_image_size_mb', '5', 'Max project image size in MB'),
('default_currency', '"USD"', 'Default currency for rates/budgets'),
('min_hourly_rate_usd', '5', 'Minimum hourly rate in USD'),
('max_hourly_rate_usd', '500', 'Maximum hourly rate in USD'),
('enable_verification', 'true', 'Enable profile verification system'),
('auto_publish_threshold', '70', 'Profile completeness % to auto-suggest publish'),
('max_skills_per_profile', '20', 'Maximum skills a developer can list'),
('max_projects_per_profile', '10', 'Maximum projects a developer can showcase'),
('match_score_algorithm_version', '1', 'Version of matching algorithm'),
('maintenance_mode', 'false', 'Enable maintenance mode'),
('registration_enabled', 'true', 'Allow new user registration'),
('email_confirmation_required', 'true', 'Require email confirmation on signup')
ON CONFLICT (key) DO NOTHING;

-- ============================================================================
-- HELPER VIEWS FOR ADMIN DASHBOARD
-- ============================================================================

-- View: All users with profile info
CREATE OR REPLACE VIEW public.admin_users_view AS
SELECT
    p.id,
    p.email,
    p.full_name,
    p.role,
    p.avatar_url,
    p.country,
    p.city,
    p.is_banned,
    p.ban_reason,
    p.banned_at,
    p.created_at,
    p.last_seen_at,
    dp.headline,
    dp.experience,
    dp.availability,
    dp.profile_completeness AS dev_completeness,
    dp.is_published AS dev_published,
    dp.verification_status AS dev_verification,
    cp.company_name,
    cp.industry,
    cp.profile_completeness AS client_completeness,
    cp.is_published AS client_published,
    cp.verification_status AS client_verification
FROM public.profiles p
LEFT JOIN public.developer_profiles dp ON dp.user_id = p.id
LEFT JOIN public.client_profiles cp ON cp.user_id = p.id
ORDER BY p.created_at DESC;

-- View: All matches with details
CREATE OR REPLACE VIEW public.admin_matches_view AS
SELECT
    m.id,
    m.client_id,
    pc.company_name AS client_company,
    pc.full_name AS client_name,
    m.developer_id,
    pd.full_name AS developer_name,
    pd.headline AS developer_headline,
    m.client_need_id,
    cn.project_type,
    m.match_score,
    m.status,
    m.initiated_by,
    m.created_at,
    m.responded_at,
    m.completed_at
FROM public.matches m
JOIN public.profiles pc ON pc.id = m.client_id
LEFT JOIN public.client_profiles ccp ON ccp.user_id = m.client_id
JOIN public.profiles pd ON pd.id = m.developer_id
LEFT JOIN public.developer_profiles dpd ON dpd.user_id = m.developer_id
LEFT JOIN public.client_needs cn ON cn.id = m.client_need_id
ORDER BY m.created_at DESC;

-- View: Pending verifications
CREATE OR REPLACE VIEW public.admin_pending_verifications AS
SELECT
    'developer' AS profile_type,
    p.id AS user_id,
    p.email,
    p.full_name,
    dp.headline,
    dp.verification_status,
    dp.verification_notes,
    dp.updated_at AS submitted_at
FROM public.profiles p
JOIN public.developer_profiles dp ON dp.user_id = p.id
WHERE dp.verification_status = 'pending'
UNION ALL
SELECT
    'client' AS profile_type,
    p.id AS user_id,
    p.email,
    p.full_name,
    cp.company_name AS headline,
    cp.verification_status,
    cp.verification_notes,
    cp.updated_at AS submitted_at
FROM public.profiles p
JOIN public.client_profiles cp ON cp.user_id = p.id
WHERE cp.verification_status = 'pending'
ORDER BY submitted_at DESC;

-- View: Reported/flagged content (placeholder for future reporting feature)
CREATE OR REPLACE VIEW public.admin_reported_content AS
SELECT 'match' AS content_type, id, client_id AS reported_by, developer_id AS reported_user,
       'match' AS reason, created_at, status
FROM public.matches
WHERE status = 'pending'
UNION ALL
SELECT 'review' AS content_type, id, reviewer_id AS reported_by, reviewee_id AS reported_user,
       'review' AS reason, created_at, is_public::text AS status
FROM public.reviews
WHERE is_public = FALSE
ORDER BY created_at DESC;

-- ============================================================================
-- RPC FUNCTIONS FOR ADMIN OPERATIONS
-- ============================================================================

-- Ban/unban user
CREATE OR REPLACE FUNCTION public.admin_ban_user(
    target_user_id UUID,
    ban_reason_text TEXT,
    ban_action BOOLEAN -- true = ban, false = unban
)
RETURNS VOID AS $$
DECLARE
    admin_id UUID := auth.uid();
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can ban/unban users';
    END IF;

    IF ban_action THEN
        UPDATE public.profiles
        SET is_banned = TRUE,
            ban_reason = ban_reason_text,
            banned_at = NOW(),
            banned_by = admin_id
        WHERE id = target_user_id;

        INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, reason)
        VALUES (admin_id, 'ban_user', 'user', target_user_id, ban_reason_text);
    ELSE
        UPDATE public.profiles
        SET is_banned = FALSE,
            ban_reason = NULL,
            banned_at = NULL,
            banned_by = NULL
        WHERE id = target_user_id;

        INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, reason)
        VALUES (admin_id, 'unban_user', 'user', target_user_id, 'User unbanned');
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Verify/reject profile
CREATE OR REPLACE FUNCTION public.admin_verify_profile(
    target_user_id UUID,
    profile_type TEXT, -- 'developer' or 'client'
    verify_action BOOLEAN, -- true = verify, false = reject
    notes_text TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
    admin_id UUID := auth.uid();
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can verify profiles';
    END IF;

    IF profile_type = 'developer' THEN
        IF verify_action THEN
            UPDATE public.developer_profiles
            SET verification_status = 'verified',
                verified_at = NOW(),
                verified_by = admin_id,
                verification_notes = notes_text
            WHERE user_id = target_user_id;

            INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, reason)
            VALUES (admin_id, 'verify_profile', 'developer_profile', target_user_id, notes_text);
        ELSE
            UPDATE public.developer_profiles
            SET verification_status = 'rejected',
                verification_notes = notes_text
            WHERE user_id = target_user_id;

            INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, reason)
            VALUES (admin_id, 'reject_verification', 'developer_profile', target_user_id, notes_text);
        END IF;
    ELSIF profile_type = 'client' THEN
        IF verify_action THEN
            UPDATE public.client_profiles
            SET verification_status = 'verified',
                verified_at = NOW(),
                verified_by = admin_id,
                verification_notes = notes_text
            WHERE user_id = target_user_id;

            INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, reason)
            VALUES (admin_id, 'verify_profile', 'client_profile', target_user_id, notes_text);
        ELSE
            UPDATE public.client_profiles
            SET verification_status = 'rejected',
                verification_notes = notes_text
            WHERE user_id = target_user_id;

            INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, reason)
            VALUES (admin_id, 'reject_verification', 'client_profile', target_user_id, notes_text);
        END IF;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Delete content (admin)
CREATE OR REPLACE FUNCTION public.admin_delete_content(
    content_type TEXT, -- 'project', 'client_need', 'match', 'message', 'review'
    content_id UUID,
    reason_text TEXT
)
RETURNS VOID AS $$
DECLARE
    admin_id UUID := auth.uid();
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can delete content';
    END IF;

    CASE content_type
        WHEN 'project' THEN
            DELETE FROM public.projects WHERE id = content_id;
        WHEN 'client_need' THEN
            DELETE FROM public.client_needs WHERE id = content_id;
        WHEN 'match' THEN
            DELETE FROM public.matches WHERE id = content_id;
        WHEN 'message' THEN
            DELETE FROM public.messages WHERE id = content_id;
        WHEN 'review' THEN
            DELETE FROM public.reviews WHERE id = content_id;
        ELSE
            RAISE EXCEPTION 'Invalid content type';
    END CASE;

    INSERT INTO public.audit_logs (admin_id, action, target_type, target_id, reason)
    VALUES (admin_id, 'delete_content', content_type, content_id, reason_text);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Get site stats for admin dashboard
CREATE OR REPLACE FUNCTION public.admin_get_stats()
RETURNS JSONB AS $$
DECLARE
    stats JSONB;
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can view stats';
    END IF;

    SELECT jsonb_build_object(
        'total_users', (SELECT COUNT(*) FROM public.profiles),
        'total_developers', (SELECT COUNT(*) FROM public.profiles WHERE role = 'developer'),
        'total_clients', (SELECT COUNT(*) FROM public.profiles WHERE role = 'client'),
        'total_admins', (SELECT COUNT(*) FROM public.profiles WHERE role = 'admin'),
        'banned_users', (SELECT COUNT(*) FROM public.profiles WHERE is_banned = TRUE),
        'published_developers', (SELECT COUNT(*) FROM public.developer_profiles WHERE is_published = TRUE),
        'published_clients', (SELECT COUNT(*) FROM public.client_profiles WHERE is_published = TRUE),
        'pending_dev_verifications', (SELECT COUNT(*) FROM public.developer_profiles WHERE verification_status = 'pending'),
        'pending_client_verifications', (SELECT COUNT(*) FROM public.client_profiles WHERE verification_status = 'pending'),
        'total_projects', (SELECT COUNT(*) FROM public.projects),
        'total_client_needs', (SELECT COUNT(*) FROM public.client_needs WHERE is_active = TRUE),
        'total_matches', (SELECT COUNT(*) FROM public.matches),
        'pending_matches', (SELECT COUNT(*) FROM public.matches WHERE status = 'pending'),
        'accepted_matches', (SELECT COUNT(*) FROM public.matches WHERE status = 'accepted'),
        'total_messages', (SELECT COUNT(*) FROM public.messages),
        'unread_notifications', (SELECT COUNT(*) FROM public.notifications WHERE is_read = FALSE)
    ) INTO stats;

    RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Search users for admin
CREATE OR REPLACE FUNCTION public.admin_search_users(
    search_query TEXT DEFAULT NULL,
    role_filter user_role DEFAULT NULL,
    status_filter TEXT DEFAULT NULL, -- 'all', 'banned', 'active', 'pending_verification'
    limit_count INTEGER DEFAULT 50,
    offset_count INTEGER DEFAULT 0
)
RETURNS SETOF public.admin_users_view AS $$
BEGIN
    IF NOT public.is_admin() THEN
        RAISE EXCEPTION 'Only admins can search users';
    END IF;

    RETURN QUERY
    SELECT * FROM public.admin_users_view
    WHERE (search_query IS NULL OR
           email ILIKE '%' || search_query || '%' OR
           full_name ILIKE '%' || search_query || '%' OR
           company_name ILIKE '%' || search_query || '%' OR
           headline ILIKE '%' || search_query || '%')
    AND (role_filter IS NULL OR role = role_filter)
    AND (status_filter IS NULL OR status_filter = 'all' OR
         (status_filter = 'banned' AND is_banned = TRUE) OR
         (status_filter = 'active' AND is_banned = FALSE AND last_seen_at > NOW() - INTERVAL '30 days') OR
         (status_filter = 'pending_verification' AND
          (verification_status = 'pending' OR client_verification = 'pending')))
    ORDER BY created_at DESC
    LIMIT limit_count OFFSET offset_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- GRANT PERMISSIONS
-- ============================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO anon, authenticated;

-- Note: RLS policies control actual access, these grants just allow the roles to execute