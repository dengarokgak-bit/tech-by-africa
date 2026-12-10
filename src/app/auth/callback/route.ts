import { NextResponse } from "next/server";
import { createClient } from "../../../lib/supabase/server";

// Where the link in the confirmation email lands.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/join";
  // Only allow redirects to pages on this site.
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/join";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${safeNext}`);
  }
  return NextResponse.redirect(`${origin}/sign-in?error=confirm`);
}
