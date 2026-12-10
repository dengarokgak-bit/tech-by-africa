import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Verifications | Admin | TECH BY AFRICA",
};

interface PendingVerification {
  profile_type: "developer" | "client";
  user_id: string;
  email: string;
  full_name: string | null;
  headline: string | null;
  verification_status: string;
  verification_notes: string | null;
  submitted_at: string;
}

export default async function AdminVerificationsPage() {
  const supabase = await createClient();

  const { data: verifications } = await supabase
    .from("admin_pending_verifications")
    .select("*");

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Profile Verifications</h1>
        <p className="admin-subtitle">Review and approve/reject verification requests</p>
      </header>

      {verifications && verifications.length > 0 ? (
        <div className="table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Type</th>
                <th>Profile Info</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {verifications.map((v) => (
                <tr key={v.user_id}>
                  <td>
                    <div className="user-cell">
                      <div className="user-avatar placeholder">
                        {v.full_name?.[0]?.toUpperCase() || v.email[0].toUpperCase()}
                      </div>
                      <div>
                        <span className="user-name">{v.full_name || "Unnamed"}</span>
                        <span className="user-email">{v.email}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`role-badge role-${v.profile_type}`}>
                      {v.profile_type.charAt(0).toUpperCase() + v.profile_type.slice(1)}
                    </span>
                  </td>
                  <td>
                    {v.profile_type === "developer" ? (
                      <>
                        <p className="profile-headline">{v.headline || "No headline"}</p>
                        <span className="text-muted">Developer profile</span>
                      </>
                    ) : (
                      <>
                        <p className="profile-headline">{v.headline || "No company name"}</p>
                        <span className="text-muted">Client profile</span>
                      </>
                    )}
                  </td>
                  <td>
                    <span className="verification-badge pending">Pending Review</span>
                  </td>
                  <td>{new Date(v.submitted_at).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="action-btn success"
                        onClick={() => handleVerify(v.user_id, v.profile_type, true)}
                      >
                        Approve
                      </button>
                      <button
                        className="action-btn danger"
                        onClick={() => handleVerify(v.user_id, v.profile_type, false)}
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <p>No pending verifications. 🎉</p>
        </div>
      )}
    </div>
  );
}

function handleVerify(userId: string, profileType: "developer" | "client", approve: boolean) {
  const notes = prompt(approve ? "Optional verification notes:" : "Rejection reason (required):");
  if (!approve && !notes) return;

  fetch("/api/admin/verify-profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, profileType, approve, notes }),
  }).then(() => window.location.reload());
}