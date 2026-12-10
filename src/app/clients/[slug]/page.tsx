import type { Metadata } from "next";
import Link from "next/link";
import { ContactLinks } from "../../../features/contact/ContactLinks";
import { notFound } from "next/navigation";
import { experienceLabels } from "../../../constants/developers";
import { getClientBySlug, getClients } from "../../../features/clients/data";
import { getDevelopers } from "../../../features/developers/data";
import { getInitials } from "../../../features/developers/utils";
import { projectTypeLabels, workTypeLabels } from "../../../features/hiring/constants";
import { MatchCard } from "../../../features/hiring/MatchCard";
import { rankDevelopers } from "../../../features/hiring/match";

type Params = { slug: string };

export function generateStaticParams() {
  return getClients().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const c = getClientBySlug(slug);
  return c
    ? { title: `${c.name} | TECH BY AFRICA`, description: `Looking for: ${projectTypeLabels[c.projectType]}` }
    : { title: "Client not found | TECH BY AFRICA" };
}

export default async function ClientProfilePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const c = getClientBySlug(slug);
  if (!c) notFound();

  const place = [c.city, c.country].filter(Boolean).join(", ");
  const matches = rankDevelopers(getDevelopers(), c).slice(0, 3);

  return (
    <div className="section-container dev-page dev-profile">
      <Link href="/clients" className="text-link">&larr; All clients</Link>

      <header className="dev-profile-head">
        <div className="dev-avatar dev-avatar-lg" aria-hidden="true">{getInitials(c.name)}</div>
        <div>
          <h1 className="dev-title">{c.name}</h1>
          <p className="dev-meta">{[c.organisation, place].filter(Boolean).join(" · ")}</p>
        </div>
      </header>

      <dl className="dev-facts">
        <div><dt>Looking for</dt><dd>{projectTypeLabels[c.projectType]}</dd></div>
        <div><dt>Arrangement</dt><dd>{workTypeLabels[c.workType]}</dd></div>
        <div><dt>Experience wanted</dt><dd>{c.experience === "any" ? "Any" : experienceLabels[c.experience]}</dd></div>
      </dl>

      {c.details.trim() && (
        <section className="dev-block">
          <h2>Why they are hiring</h2>
          <p className="dev-bio">{c.details}</p>
        </section>
      )}

      {c.skills.length > 0 && (
        <section className="dev-block">
          <h2>Skills needed</h2>
          <ul className="dev-chips">
            {c.skills.map((s) => (<li key={s} className="dev-chip">{s}</li>))}
          </ul>
        </section>
      )}

      <section className="dev-block">
        <h2>Developers who fit</h2>
        {matches.length > 0 ? (
          <div className="dev-grid">
            {matches.map((m) => (<MatchCard key={m.developer.id} match={m} />))}
          </div>
        ) : (
          <div className="project-placeholder">
            <h3>No close matches yet</h3>
            <p>As more developers join, the best fits will appear here.</p>
          </div>
        )}
        <p className="dev-note">
          Matches compare the client&apos;s needs with what developers wrote in their own profiles. They are
          not verified and do not guarantee quality.
        </p>
      </section>

      <section className="dev-block">
        <h2>Contact</h2>
        <ContactLinks email={c.showEmail === false ? undefined : c.email} phone={c.showPhone === false ? undefined : c.phone} />
        <div className="hero-actions">
          <button type="button" className="button-secondary" disabled>Message</button>
          <button type="button" className="button-secondary" disabled>Offer to help</button>
        </div>
        <p className="dev-note">Messaging is not available yet. It arrives with accounts.</p>
      </section>
    </div>
  );
}
