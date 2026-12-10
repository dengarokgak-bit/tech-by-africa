import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Dashboard | TECH BY AFRICA",
};

interface Stats {
  total_users: number;
  total_developers: number;
  total_clients: number;
  total_admins: number;
  banned_users: number;
  published_developers: number;
  published_clients: number;
  pending_dev_verifications: number;
  pending_client_verifications: number;
  total_projects: number;
  total_client_needs: number;
  total_matches: number;
  pending_matches: number;
  accepted_matches: number;
  total_messages: number;
  unread_notifications: number;
}

const statCards = [
  { key: "total_users", label: "Total Users", icon: "👥", color: "bg-blue-500" },
  { key: "total_developers", label: "Developers", icon: "💻", color: "bg-green-500" },
  { key: "total_clients", label: "Clients", icon: "🏢", color: "bg-purple-500" },
  { key: "banned_users", label: "Banned", icon: "🚫", color: "bg-red-500" },
  { key: "published_developers", label: "Published Devs", icon: "✅", color: "bg-emerald-500" },
  { key: "published_clients", label: "Published Clients", icon: "✅", color: "bg-teal-500" },
  { key: "pending_dev_verifications", label: "Pending Dev Verif.", icon: "⏳", color: "bg-yellow-500" },
  { key: "pending_client_verifications", label: "Pending Client Verif.", icon: "⏳", color: "bg-orange-500" },
  { key: "total_projects", label: "Projects", icon: "📁", color: "bg-indigo-500" },
  { key: "total_client_needs", label: "Active Job Posts", icon: "💼", color: "bg-pink-500" },
  { key: "total_matches", label: "Total Matches", icon: "🤝", color: "bg-cyan-500" },
  { key: "pending_matches", label: "Pending Matches", icon: "⏳", color: "bg-amber-500" },
  { key: "accepted_matches", label: "Accepted Matches", icon: "✅", color: "bg-lime-500" },
  { key: "total_messages", label: "Messages", icon: "💬", color: "bg-violet-500" },
  { key: "unread_notifications", label: "Unread Notifications", icon: "🔔", color: "bg-rose-500" },
];

export default async function AdminDashboard() {
  const supabase = await createClient();

  const { data: stats } = await supabase.rpc("admin_get_stats") as { data: Stats | null };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Dashboard Overview</h1>
        <p className="admin-subtitle">Platform statistics and quick actions</p>
      </header>

      <div className="stats-grid">
        {statCards.map((card) => (
          <Link
            key={card.key}
            href={`/admin/${card.key === "total_users" || card.key === "total_developers" || card.key === "total_clients" || card.key === "banned_users" ? "users" : card.key.includes("verification") ? "verifications" : card.key.includes("match") ? "matches" : card.key.includes("project") || card.key.includes("client_need") ? "content" : "stats"}`}
            className="stat-card"
          >
            <div className="stat-icon" style={{ backgroundColor: card.color.replace("bg-", "").replace("-500", "") }}>
              <span>{card.icon}</span>
            </div>
            <div className="stat-content">
              <p className="stat-value">{stats?.[card.key as keyof Stats] ?? 0}</p>
              <p className="stat-label">{card.label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="admin-sections">
        <section className="admin-section">
          <div className="section-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="actions-grid">
            <Link href="/admin/users" className="action-card">
              <span className="action-icon">👥</span>
              <div>
                <h3>Manage Users</h3>
                <p>View, search, ban/unban users</p>
              </div>
            </Link>
            <Link href="/admin/verifications" className="action-card">
              <span className="action-icon">✅</span>
              <div>
                <h3>Review Verifications</h3>
                <p>{stats?.pending_dev_verifications ?? 0} dev + {stats?.pending_client_verifications ?? 0} client pending</p>
              </div>
            </Link>
            <Link href="/admin/matches" className="action-card">
              <span className="action-icon">🤝</span>
              <div>
                <h3>Monitor Matches</h3>
                <p>{stats?.pending_matches ?? 0} pending, {stats?.accepted_matches ?? 0} accepted</p>
              </div>
            </Link>
            <Link href="/admin/content" className="action-card">
              <span className="action-icon">📄</span>
              <div>
                <h3>Moderate Content</h3>
                <p>Review projects, job posts, reports</p>
              </div>
            </Link>
            <Link href="/admin/settings" className="action-card">
              <span className="action-icon">⚙️</span>
              <div>
                <h3>Site Settings</h3>
                <p>Configure platform settings</p>
              </div>
            </Link>
          </div>
        </section>

        <section className="admin-section">
          <div className="section-header">
            <h2>Recent Activity</h2>
            <Link href="/admin/users" className="text-link">View all users →</Link>
          </div>
          <RecentUsersTable />
        </section>
      </div>
    </div>
  );
}

async function RecentUsersTable() {
  const supabase = await createClient();

  const { data: users } = await supabase
    .from("profiles")
    .select(`
      id,
      email,
      full_name,
      role,
      avatar_url,
      country,
      is_banned,
      created_at,
      last_seen_at
    `)
    .order("created_at", { ascending: false })
    .limit(10);

  if (!users || users.length === 0) {
    return <p className="empty-state">No users yet.</p>;
  }

  return (
    <div className="table-container">
      <table className="admin-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>Location</th>
            <th>Status</th>
            <th>Last Seen</th>
            <th>Joined</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <div className="user-cell">
                  {user.avatar_url ? (
                    <img src={user.avatar_url} alt="" className="user-avatar" />
                  ) : (
                    <div className="user-avatar placeholder">{user.full_name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}</div>
                  )}
                  <div>
                    <span className="user-name">{user.full_name || "Unnamed"}</span>
                    <span className="user-email">{user.email}</span>
                  </div>
                </div>
              </td>
              <td>
                <span className={`role-badge role-${user.role}`}>
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </span>
              </td>
              <td>{user.country || "—"}</td>
              <td>
                <span className={user.is_banned ? "status-badge banned" : "status-badge active"}>
                  {user.is_banned ? "Banned" : "Active"}
                </span>
              </td>
              <td>{user.last_seen_at ? new Date(user.last_seen_at).toLocaleDateString() : "Never"}</td>
              <td>{new Date(user.created_at).toLocaleDateString()}</td>
              <td>
                <Link href={`/admin/users/${user.id}`} className="action-btn">View</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}