import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Manage Users | Admin | TECH BY AFRICA",
};

interface AdminUser {
  id: string;
  email: string;
  full_name: string | null;
  role: "developer" | "client" | "admin";
  avatar_url: string | null;
  country: string | null;
  city: string | null;
  is_banned: boolean;
  ban_reason: string | null;
  banned_at: string | null;
  created_at: string;
  last_seen_at: string | null;
  headline: string | null;
  experience: string | null;
  availability: string | null;
  dev_completeness: number | null;
  dev_published: boolean | null;
  dev_verification: string | null;
  company_name: string | null;
  industry: string | null;
  client_completeness: number | null;
  client_published: boolean | null;
  client_verification: string | null;
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    role?: string;
    status?: string;
    page?: string;
  }>;
}) {
  const { q, role, status, page = "1" } = await searchParams;
  const supabase = await createClient();
  const currentPage = parseInt(page, 10);
  const pageSize = 20;
  const offset = (currentPage - 1) * pageSize;

  const { data: users, count } = await supabase.rpc("admin_search_users", {
    search_query: q || null,
    role_filter: role || null,
    status_filter: status || null,
    limit_count: pageSize,
    offset_count: offset,
  }) as { data: AdminUser[] | null; count: number | null };

  const totalPages = Math.ceil((count || 0) / pageSize);

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>User Management</h1>
        <p className="admin-subtitle">Search, filter, and manage platform users</p>
      </header>

      <div className="admin-filters">
        <form method="GET" className="filters-form">
          <div className="filter-group">
            <input
              type="search"
              name="q"
              placeholder="Search name, email, company, headline..."
              value={q || ""}
              className="filter-input"
            />
          </div>
          <div className="filter-group">
            <select name="role" className="filter-select">
              <option value="">All Roles</option>
              <option value="developer" selected={role === "developer"}>Developer</option>
              <option value="client" selected={role === "client"}>Client</option>
              <option value="admin" selected={role === "admin"}>Admin</option>
            </select>
          </div>
          <div className="filter-group">
            <select name="status" className="filter-select">
              <option value="">All Status</option>
              <option value="active" selected={status === "active"}>Active</option>
              <option value="banned" selected={status === "banned"}>Banned</option>
              <option value="pending_verification" selected={status === "pending_verification"}>Pending Verification</option>
            </select>
          </div>
          <button type="submit" className="button-primary">Filter</button>
          {(q || role || status) && (
            <a href="/admin/users" className="button-secondary">Clear</a>
          )}
        </form>
      </div>

      <div className="table-container">
        {users && users.length > 0 ? (
          <>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Profile</th>
                  <th>Verification</th>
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
                          <div className="user-avatar placeholder">
                            {user.full_name?.[0]?.toUpperCase() || user.email[0].toUpperCase()}
                          </div>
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
                    <td>
                      {user.role === "developer" ? (
                        <>
                          <p className="profile-headline">{user.headline || "No headline"}</p>
                          <div className="profile-meta">
                            <span className="completeness">
                              {user.dev_completeness}% complete
                            </span>
                            {user.dev_published && <span className="badge published">Published</span>}
                          </div>
                        </>
                      ) : user.role === "client" ? (
                        <>
                          <p className="profile-headline">{user.company_name || "No company"}</p>
                          <div className="profile-meta">
                            <span className="completeness">
                              {user.client_completeness}% complete
                            </span>
                            {user.client_published && <span className="badge published">Published</span>}
                          </div>
                        </>
                      ) : (
                        <span className="text-muted">Admin account</span>
                      )}
                    </td>
                    <td>
                      {user.role === "developer" ? (
                        <VerificationBadge status={user.dev_verification} />
                      ) : user.role === "client" ? (
                        <VerificationBadge status={user.client_verification} />
                      ) : (
                        <span className="text-muted">N/A</span>
                      )}
                    </td>
                    <td>
                      {user.country && (
                        <>
                          <span>{user.country}</span>
                          {user.city && <span className="text-muted">, {user.city}</span>}
                        </>
                      )}
                    </td>
                    <td>
                      <span className={user.is_banned ? "status-badge banned" : "status-badge active"}>
                        {user.is_banned ? "Banned" : "Active"}
                      </span>
                    </td>
                    <td>{user.last_seen_at ? new Date(user.last_seen_at).toLocaleDateString() : "Never"}</td>
                    <td>{new Date(user.created_at).toLocaleDateString()}</td>
                    <td>
                      <div className="action-buttons">
                        <a href={`/admin/users/${user.id}`} className="action-btn">View</a>
                        {user.is_banned ? (
                          <button
                            className="action-btn danger"
                            onClick={() => handleBanUser(user.id, false)}
                          >
                            Unban
                          </button>
                        ) : user.role !== "admin" ? (
                          <button
                            className="action-btn danger"
                            onClick={() => handleBanUser(user.id, true)}
                          >
                            Ban
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="pagination">
                {currentPage > 1 && (
                  <a href={`/admin/users?page=${currentPage - 1}${q ? `&q=${q}` : ""}${role ? `&role=${role}` : ""}${status ? `&status=${status}` : ""}`} className="page-btn">
                    ← Previous
                  </a>
                )}
                <span className="page-info">
                  Page {currentPage} of {totalPages} ({count} total)
                </span>
                {currentPage < totalPages && (
                  <a href={`/admin/users?page=${currentPage + 1}${q ? `&q=${q}` : ""}${role ? `&role=${role}` : ""}${status ? `&status=${status}` : ""}`} className="page-btn">
                    Next →
                  </a>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="empty-state">No users found matching your criteria.</p>
        )}
      </div>
    </div>
  );
}

function VerificationBadge({ status }: { status: string | null }) {
  if (!status) return <span className="text-muted">Not submitted</span>;

  const badges = {
    unverified: <span className="verification-badge unverified">Unverified</span>,
    pending: <span className="verification-badge pending">Pending Review</span>,
    verified: <span className="verification-badge verified">Verified ✓</span>,
    rejected: <span className="verification-badge rejected">Rejected</span>,
  };

  return badges[status as keyof typeof badges] || <span className="text-muted">{status}</span>;
}

function handleBanUser(userId: string, ban: boolean) {
  const reason = ban ? prompt("Enter ban reason:") : "Unbanned by admin";
  if (ban && !reason) return;

  fetch("/api/admin/ban-user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, ban, reason }),
  }).then(() => window.location.reload());
}