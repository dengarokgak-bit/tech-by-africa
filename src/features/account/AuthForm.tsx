"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { isSupabaseConfigured } from "../../lib/supabase/env";
import { isValidEmail } from "../contact/validate";

type Role = "developer" | "client";

interface Props {
  mode: "signin" | "create";
  role: Role | null;
}

export function AuthForm({ mode, role }: Props) {
  const router = useRouter();
  const creating = mode === "create";
  const [chosen, setChosen] = useState<Role>(role ?? "developer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  if (!isSupabaseConfigured) {
    return (
      <p className="dev-bio" style={{ margin: 0 }}>
        Accounts are not switched on yet: this site is missing its Supabase settings. If you are the site
        owner, add them to <code>.env.local</code> and restart the server.
      </p>
    );
  }

  const dest = creating ? (chosen === "client" ? "/hire" : "/profile/create") : role === "client" ? "/hire" : role === "developer" ? "/profile/create" : "/join";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!isValidEmail(email)) return setError("Enter a valid email address.");
    if (creating && password.length < 8) return setError("Use a password of at least 8 characters.");
    if (!creating && password === "") return setError("Enter your password.");

    setBusy(true);
    const supabase = createClient();

    if (creating) {
      const { data, error: err } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(dest)}`,
          data: { role: chosen },
        },
      });
      setBusy(false);
      if (err) return setError(err.message);
      if (data.session) {
        router.push(dest);
        router.refresh();
      } else {
        setSent(true);
      }
    } else {
      const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      setBusy(false);
      if (err) return setError(err.message);
      router.push(dest);
      router.refresh();
    }
  };

  if (sent) {
    return (
      <div role="status">
        <h2 style={{ fontSize: 20, margin: "0 0 10px" }}>Check your email</h2>
        <p className="dev-bio" style={{ margin: 0 }}>
          We sent a confirmation link to <strong>{email.trim()}</strong>. Open it to finish creating your
          account. If it does not arrive in a few minutes, check your spam folder.
        </p>
      </div>
    );
  }

  return (
    <form className="pb-form" onSubmit={submit} noValidate style={{ maxWidth: 420 }}>
      {creating && (
        <div className="dev-field">
          <label htmlFor="au-role">I am a</label>
          <select id="au-role" value={chosen} onChange={(e) => setChosen(e.target.value as Role)}>
            <option value="developer">Developer</option>
            <option value="client">Client looking to hire</option>
          </select>
        </div>
      )}
      <div className="dev-field">
        <label htmlFor="au-email">Email</label>
        <input id="au-email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <div className="dev-field">
        <label htmlFor="au-pass">Password</label>
        <input id="au-pass" type="password" autoComplete={creating ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
        {creating && <p className="pb-help">At least 8 characters.</p>}
      </div>
      {error && <p className="pb-error" role="alert">{error}</p>}
      <button type="submit" className="button-primary" disabled={busy}>
        {busy ? "Please wait…" : creating ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}
