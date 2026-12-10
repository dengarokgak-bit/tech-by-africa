import Link from "next/link";
import { getInitials } from "../developers/utils";
import type { Match } from "./match";

export function MatchCard({ match }: { match: Match }) {
  const { developer: d, score, reasons, caution } = match;
  return (
    <article className="mt-card">
      <div className="mt-top">
        <div className="dev-avatar" aria-hidden="true">{getInitials(d.name)}</div>
        <div className="mt-id">
          <h3><Link href={`/developers/${d.slug}`}>{d.name}</Link></h3>
          <p className="dev-meta">{d.headline} &middot; {d.country}</p>
        </div>
        <div className="mt-score" aria-label={`${score} percent match`}>{score}%</div>
      </div>
      <div className="mt-bar" aria-hidden="true"><span style={{ width: `${score}%` }} /></div>
      {reasons.length > 0 && (
        <ul className="dev-chips">
          {reasons.map((r) => (<li key={r} className="dev-chip">{r}</li>))}
        </ul>
      )}
      {caution && <p className="pb-help" style={{ marginTop: 10 }}>{caution}</p>}
    </article>
  );
}
