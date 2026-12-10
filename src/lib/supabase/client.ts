import { createBrowserClient } from "@supabase/ssr";
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "./env";

/** For Client Components (code that runs in the browser). */
export function createClient() {
  if (!isSupabaseConfigured) throw new Error("Supabase is not configured. Check .env.local.");
  return createBrowserClient(supabaseUrl!, supabaseKey!);
}
