import Link from "next/link";
import { getInitials } from "../developers/utils";
import { projectTypeLabels, workTypeLabels } from "../hiring/constants";
import type { Client } from "./types";

export function ClientCard({ client: c }: { client: Client }) {
  const place = [c.city, c.country].filter(Boolean).join(", ");
  return (
    <article className="dev-card">
      <div className="dev-card-top">
        <div className="dev-avatar" aria-hidden="true">{getInitials(c.name)}</div>
      </div>
      <h3>
        <Link href={`/clients/${c.slug}`}>{c.name}</Link>
      </h3>
      <p className="dev-meta">{[c.organisation, place].filter(Boolean).join(" · ")}</p>
      <p className="dev-meta" style={{ marginTop: 14 }}>
        Looking for: <strong style={{ color: "var(--text)" }}>{projectTypeLabels[c.projectType]}</strong>
      </p>
      {c.skills.length > 0 && (
        <ul className="dev-chips" aria-label="Skills needed">
          {c.skills.map((s) => (<li key={s} className="dev-chip">{s}</li>))}
        </ul>
      )}
      <p className="dev-status">{workTypeLabels[c.workType]}</p>
    </article>
  );
}
