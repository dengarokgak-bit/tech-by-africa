import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "../../features/account/AuthForm";

export const metadata: Metadata = { title: "Sign in | TECH BY AFRICA" };

type Props = { searchParams: Promise<{ as?: string; mode?: string; error?: string }> };

export default async function SignInPage({ searchParams }: Props) {
  const { as, mode, error } = await searchParams;
  const role = as === "client" || as === "developer" ? as : null;
  const creating = mode === "create";
  const roleQuery = role ? `as=${role}` : "";

  return (
    <div className="section-container dev-page">
      <p className="eyebrow"><span className="status-dot" />ACCOUNTS</p>
      <h1 className="dev-title">{creating ? "Create your account" : "Sign in"}</h1>

      <div className="inv-panel" style={{ marginTop: 28 }}>
        {error === "confirm" && (
          <p className="pb-error" role="alert" style={{ marginBottom: 16 }}>
            That confirmation link did not work or has expired. Try signing in, or create the account again.
          </p>
        )}
        <AuthForm mode={creating ? "create" : "signin"} role={role} />
        <p className="pb-help" style={{ marginTop: 22 }}>
          {creating ? (
            <>Already have an account? <Link href={`/sign-in${roleQuery ? `?${roleQuery}` : ""}`} className="text-link">Sign in</Link></>
          ) : (
            <>New here? <Link href={`/sign-in?mode=create${roleQuery ? `&${roleQuery}` : ""}`} className="text-link">Create an account</Link></>
          )}
        </p>
      </div>
    </div>
  );
}
