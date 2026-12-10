import Link from "next/link";
import { availabilityLabels } from "../../constants/developers";
import type { Developer } from "../../types/developer";
import { getInitials } from "./utils";

export function DeveloperCard({ developer: d }: { developer: Developer }) {
  return (
    <article className="dev-card">
      <div className="dev-card-top">
        <div className="dev-avatar" aria-hidden="true">{getInitials(d.name)}</div>
      </div>
      <h3>
        <Link href={`/developers/${d.slug}`}>{d.name}</Link>
      </h3>
      <p className="dev-meta">{d.headline} &middot; {d.country}</p>
      <ul className="dev-chips" aria-label="Skills">
        {d.skills.map((s) => (
          <li key={s} className="dev-chip">{s}</li>
        ))}
      </ul>
      <p className={d.availability === "unavailable" ? "dev-status dev-status-off" : "dev-status"}>
        {availabilityLabels[d.availability]}
      </p>
    </article>
  );
}
