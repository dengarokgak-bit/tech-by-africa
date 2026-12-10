"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { isSupabaseConfigured } from "../../lib/supabase/env";

export function AccountCard({ role }: { role: "developer" | "client" }) {
  // undefined = still checking, null = signed out, string = signed-in email
  const [email, setEmail] = useState<string | null | undefined>(isSupabaseConfigured ? undefined : null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
    const { data } = supabase.auth.onAuthStateChange((_event, session) => setEmail(session?.user?.email ?? null));
    return () => data.subscription.unsubscribe();
  }, []);

  const signOut = async () => {
    await createClient().auth.signOut();
    setEmail(null);
  };

  return (
    <section className="pb-card ac-card" aria-label="Account">
      <div>
        <h2>Account</h2>
        {email === undefined ? (
          <p className="pb-lead" style={{ margin: 0 }}>Checking your account…</p>
        ) : email ? (
          <p className="pb-lead" style={{ margin: 0 }}>
            Signed in as <strong>{email}</strong>. Saving your {role} profile to your account is the next step
            we are building, so for now this profile is still a private draft in this browser.
          </p>
        ) : (
          <p className="pb-lead" style={{ margin: 0 }}>
            Create an account to keep your {role} profile. Saving to your account is coming next, so for now
            your profile stays a private draft in this browser.
          </p>
        )}
      </div>
      {email === undefined ? null : email ? (
        <div className="hero-actions">
          <button type="button" className="button-secondary" onClick={signOut}>Sign out</button>
        </div>
      ) : (
        <div className="hero-actions">
          <Link href={`/sign-in?as=${role}`} className="button-secondary">Sign in</Link>
          <Link href={`/sign-in?mode=create&as=${role}`} className="button-primary">Create account</Link>
        </div>
      )}
    </section>
  );
}
