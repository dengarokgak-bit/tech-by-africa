export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

/** Service role for server-side operations (admin features, triggers) */
export const hasServiceRoleKey = Boolean(supabaseServiceRoleKey && supabaseServiceRoleKey.length > 20);

/** False until real values are in .env.local, so an unfinished setup never breaks the site. */
export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseUrl.startsWith("https://") && supabaseKey && supabaseKey.length > 20,
);
