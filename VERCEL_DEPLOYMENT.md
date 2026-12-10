# TECH BY AFRICA - Vercel Deployment Guide

This guide covers deploying your Tech By Africa platform to Vercel with Supabase.

## ✅ Prerequisites

1. GitHub repository created (code should be committed)
2. Supabase project created with tables and RLS policies
3. Environment variables ready

---

## 📋 Phase 1: Supabase Setup

### 1.1 Create Your Tables

Run these SQL files in your Supabase SQL Editor:

**File:** `supabase/migrations/001_create_profiles.up.sql`
- Creates `developer_profiles`, `client_profiles`, `projects`, `education`, `certificates`, `client_needs`, `matches`, `admin_users`, `reports`

**File:** `supabase/migrations/002_enable_rls.sql`
- Enables Row Level Security with proper policies

**File:** `supabase/migrations/003_storage_buckets.sql`
- Creates storage buckets: `avatars`, `cvs`, `documents`

### 1.2 Get Your Supabase Keys

In Supabase Dashboard → Project Settings → API:
- **URL**: `https://your-project.supabase.co`
- **anon key**: For client-side operations
- **service_role key**: For server-side operations (keep secret!)

---

## 🚀 Phase 2: Vercel Deployment

### 2.1 Connect Repository

1. Go to [vercel.com/new](https://vercel.com/new)
2. Sign in with GitHub
3. Import your `tech-by-africa` repository
4. Select the monorepo (root) directory

### 2.2 Configure Environment Variables

In Vercel Dashboard → Project → Settings → Environment Variables

| Name | Value | Environment |
|------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | https://your-project.supabase.co | **Production** |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Your anon key | **Production** |
| `SUPABASE_SERVICE_ROLE_KEY` | Your service role key | **Production** |

⚠️ **Important**: Add the same variables to **Preview** environment for testing

### 2.3 Deploy

1. Click "Deploy" button
2. Wait for build (~1-2 minutes)
3. You'll get: `https://tech-by-africa-name.vercel.app`

---

## 🔧 Phase 3: Supabase Auth Configuration

### 3.1 Update Authentication Settings

In Supabase Dashboard → Authentication → Settings

**URL Configuration:**
- **Site URL**: `https://tech-by-africa-name.vercel.app`
- **Redirect URLs**: 
  - `https://tech-by-africa-name.vercel.app/auth/callback`
  - `https://tech-by-africa-name.vercel.app/sign-in`
  - `https://tech-by-africa-name.vercel.app/sign-in?*` (for role query params)

**Email Configuration:** (optional but recommended)
- Enable email confirmations for quality control
- Configure SMTP if using custom domain

**External OAuth**: (optional)
- Google, GitHub, LinkedIn can be configured for social logins

---

## 🌐 Phase 4: Custom Domain (When Ready)

When you're ready to buy a domain:

### 4.1 Add Domain in Vercel

1. Vercel Dashboard → Project → Settings → Domains
2. Click "Add Domain"
3. Enter your domain (e.g., `techbyafrica.com`)
4. Follow DNS instructions (add CNAME/A record)

### 4.2 Update Supabase Auth URLs

In Supabase → Authentication → Settings:
- **Site URL**: `https://techbyafrica.com`
- **Redirect URLs**: 
  - `https://techbyafrica.com/auth/callback`
  - `https://techbyafrica.com/sign-in`
  - `https://techbyafrica.com/sign-in?*`

---

## 🔄 Phase 5: Data Migration (Client-side Storage → Supabase)

Your current app stores data in localStorage. To migrate:

### 5.1 Update Profile Builder

Replace localStorage calls with Supabase API:

```typescript
// OLD (localStorage)
localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));

// NEW (Supabase)
const { data, error } = await supabase
  .from('developer_profiles')
  .upsert({ user_id: user.id, ...profileData })
  .eq('user_id', user.id);
```

### 5.2 Add Authentication Status Check

In your `AuthForm` component:
```typescript
const { data: { session } } = await supabase.auth.getSession();
if (session) {
  router.push('/profile/create'); // or appropriate home
}
```

---

## 🛡️ Phase 6: Admin Dashboard for Moderation

Create `/src/app/admin/` routes with:

### 6.1 Admin Guard
```typescript
// app/admin/layout.tsx
import { redirect } from 'next/navigation';
import { createClient } from '../../lib/supabase/server';

export default async function AdminLayout({ 
  children 
}: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) redirect('/sign-in');
  
  const { data: admin } = await supabase
    .from('admin_users')
    .select('role')
    .eq('user_id', session.user.id)
    .single();
  
  if (!admin || admin.role !== 'superadmin') {
    redirect('/');
  }
  
  return <>{children}</>;
}
```

### 6.2 Moderation UI
- Reports list with status controls
- User profile review
- Project verification workflow

---

## 📊 Phase 7: Analytics (Optional)

### 7.1 Vercel Analytics
- Built-in, no setup required
- Dashboard → Analytics tab

### 7.2 PostHog (Advanced)
```bash
npm install posthog-js
```
Add to `_app.tsx` for detailed event tracking.

---

## 🚀 Quick Deploy Checklist

- [ ] Supabase tables created (run migration files)
- [ ] RLS policies applied
- [ ] Storage buckets created
- [ ] `env.local` configured locally with Supabase keys
- [ ] Code committed to GitHub
- [ ] Vercel project created
- [ ] Environment variables set in Vercel
- [ ] Supabase Auth URLs updated to Vercel domain
- [ ] Domain purchased (optional, later)
- [ ] Data migration from localStorage to Supabase completed

---

## 📞 Support

For issues:
1. Check Vercel build logs
2. Verify Supabase RLS policies
3. Confirm CORS settings in Supabase
4. Check environment variables (case-sensitive)