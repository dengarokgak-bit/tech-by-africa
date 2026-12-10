import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Matches | Admin | TECH BY AFRICA",
};

interface AdminMatch {
  id: string;
  client_id: string;
  client_company: string | null;
  client_name: string | null;
  developer_id: string;
  developer_name: string | null;
  developer_headline: string | null;
  client_need_id: string | null;
  project_type: string | null;
  match_score: number | null;
  status: string;
  initiated_by: string | null;
  created_at: string;
  responded_at: string | null;
  completed_at: string | null;
}

export default async function AdminMatchesPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    page?: string;
  }>;
}) {
  const { status, page = "1" } = await searchParams;
  const supabase = await createClient();
  const currentPage = parseInt(page, 10);
  const pageSize = 20;
  const offset = (currentPage - 1) * pageSize;

  let query = supabase
    .from("admin_matches_view")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + pageSize - 1);

  if (status) {
    query = query.eq("status", status);
  }

  const { data: matches, count } = await query;

  const totalPages = Math.ceil((count || 0) / pageSize);

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Match Management</h1>
        <p className="admin-subtitle">Monitor connections between clients and developers</p>
      </header>

      <div className="admin-filters">
        <div className="filters-form">
          <div className="filter-group">
            <select
              value={status || ""}
              onChange={(e) => window.location.href = `/admin/matches?status=${e.target.value}`}
              className="filter-select"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="declined">Declined</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="table-container">
        {matches && matches.length > 0 ? (
          <>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>Developer</th>
                  <th>Project Type</th>
                  <th>Match Score</th>
                  <th>Status</th>
                  <th>Initiated</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar placeholder">
                          {m.client_name?.[0]?.toUpperCase() || "C"}
                        </div>
                        <div>
                          <span className="user-name">{m.client_name || "Unnamed"}</span>
                          <span className="user-email">{m.client_company || "No company"}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar placeholder">
                          {m.developer_name?.[0]?.toUpperCase() || "D"}
                        </div>
                        <div>
                          <span className="user-name">{m.developer_name || "Unnamed"}</span>
                          <span className="user-email">{m.developer_headline || "No headline"}</span>
                        </div>
                      </div>
                    </td>
                    <td>{m.project_type || "—"}</td>
                    <td>
                      {m.match_score !== null && (
                        <div className="match-score">
                          <span className={`score-${m.match_score >= 70 ? "high" : m.match_score >= 40 ? "medium" : "low"}`}>
                            {m.match_score}%
                          </span>
                        </div>
                      )}
                    </td>
                    <td>
                      <span className={`status-badge status-${m.status}`}>
                        {m.status.charAt(0).toUpperCase() + m.status.slice(1)}
                      </span>
                    </td>
                    <td>{m.initiated_by === m.client_id ? "Client" : "Developer"}</td>
                    <td>{new Date(m.created_at).toLocaleDateString()}</td>
                    <td>
                      <a href={`/admin/matches/${m.id}`} className="action-btn">View</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="pagination">
                {currentPage > 1 && (
                  <a href={`/admin/matches?page=${currentPage - 1}${status ? `&status=${status}` : ""}`} className="page-btn">
                    ← Previous
                  </a>
                )}
                <span className="page-info">
                  Page {currentPage} of {totalPages} ({count} total)
                </span>
                {currentPage < totalPages && (
                  <a href={`/admin/matches?page=${currentPage + 1}${status ? `&status=${status}` : ""}`} className="page-btn">
                    Next →
                  </a>
                )}
              </div>
            )}
          </>
        ) : (
          <p className="empty-state">No matches found.</p>
        )}
      </div>
    </div>
  );
}