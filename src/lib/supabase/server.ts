import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "./env";

type CookieToSet = { name: string; value: string; options: CookieOptions };

/** For Server Components, Server Actions and Route Handlers. Create a new one on every request. */
export async function createClient() {
  if (!isSupabaseConfigured) throw new Error("Supabase is not configured. Check .env.local.");
  const cookieStore = await cookies();
  return createServerClient(supabaseUrl!, supabaseKey!, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component. Safe to ignore: the proxy refreshes the session.
        }
      },
    },
  });
}
