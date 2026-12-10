import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Admin Dashboard | TECH BY AFRICA",
};

const navItems = [
  { href: "/admin", label: "Overview", icon: "📊" },
  { href: "/admin/users", label: "Users", icon: "👥" },
  { href: "/admin/verifications", label: "Verifications", icon: "✅" },
  { href: "/admin/matches", label: "Matches", icon: "🤝" },
  { href: "/admin/content", label: "Content", icon: "📄" },
  { href: "/admin/settings", label: "Settings", icon: "⚙️" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in?next=/admin");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Link href="/admin" className="admin-logo">
            <span className="logo-icon">⚡</span>
            <span>Admin</span>
          </Link>
          <p className="admin-tagline">TECH BY AFRICA</p>
        </div>
        <nav className="admin-nav">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="admin-nav-item"
            >
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="admin-footer">
          <Link href="/" className="admin-nav-item" target="_blank">
            <span className="nav-icon">🌐</span>
            <span>View Site</span>
          </Link>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}