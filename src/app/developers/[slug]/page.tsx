import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { availabilityLabels, experienceLabels } from "../../../constants/developers";
import { ContactActions } from "../../../features/contact/ContactActions";
import { ContactLinks } from "../../../features/contact/ContactLinks";
import { getDeveloperBySlug, getDevelopers } from "../../../features/developers/data";
import { getInitials } from "../../../features/developers/utils";
import { SocialLinks } from "../../../features/social/SocialLinks";

type Params = { slug: string };

export function generateStaticParams() {
  return getDevelopers().map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const d = getDeveloperBySlug(slug);
  return d
    ? { title: `${d.name} | TECH BY AFRICA`, description: `${d.headline}, ${d.country}` }
    : { title: "Developer not found | TECH BY AFRICA" };
}

export default async function DeveloperProfilePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const d = getDeveloperBySlug(slug);
  if (!d) notFound();

  const place = d.city ? `${d.city}, ${d.country}` : d.country;

  return (
    <div className="section-container dev-page dev-profile">
      <Link href="/developers" className="text-link">&larr; All developers</Link>

      <header className="dev-profile-head">
        <div className="dev-avatar dev-avatar-lg" aria-hidden="true">{getInitials(d.name)}</div>
        <div>
          <h1 className="dev-title">{d.name}</h1>
          <p className="dev-meta">{d.headline} &middot; {place}</p>
          <p className="dev-profile-tags">
            <span className={d.availability === "unavailable" ? "dev-status dev-status-off" : "dev-status"}>
              {availabilityLabels[d.availability]}
            </span>
          </p>
        </div>
      </header>

      <dl className="dev-facts">
        <div><dt>Experience</dt><dd>{experienceLabels[d.experience]}</dd></div>
        {d.projects.length > 0 && <div><dt>Projects</dt><dd>{d.projects.length}</dd></div>}
        {d.highlights?.map((h) => (<div key={h}><dt>Built</dt><dd>{h}</dd></div>))}
        {d.languages && d.languages.length > 0 && (
          <div><dt>Languages</dt><dd>{d.languages.join(", ")}</dd></div>
        )}
      </dl>

      <section className="dev-block">
        <h2>About</h2>
        <p className="dev-bio">{d.bio}</p>
      </section>

      {d.services && d.services.length > 0 && (
        <section className="dev-block">
          <h2>How I can help</h2>
          <ul className="dev-services">
            {d.services.map((s) => (<li key={s}>{s}</li>))}
          </ul>
        </section>
      )}

      <section className="dev-block">
        <h2>Skills</h2>
        <ul className="dev-chips">
          {d.skills.map((s) => (<li key={s} className="dev-chip">{s}</li>))}
        </ul>
      </section>

      <section className="dev-block">
        <h2>Portfolio</h2>
        {d.projects.length > 0 ? (
          <div className="dev-grid">
            {d.projects.map((p) => (
              <article key={p.id} className="dev-project">
                <div className="dev-shot" role="img" aria-label="Project screenshot placeholder">Screenshot goes here</div>
                <h3>{p.title}</h3>
                <p className="dev-meta">{p.summary}</p>
                <ul className="dev-chips">
                  {p.stack.map((s) => (<li key={s} className="dev-chip">{s}</li>))}
                </ul>
                {(p.liveUrl || p.sourceUrl) && (
                  <div className="dev-project-links">
                    {p.liveUrl && <a className="text-link" href={p.liveUrl} target="_blank" rel="noopener noreferrer">Live site</a>}
                    {p.sourceUrl && <a className="text-link" href={p.sourceUrl} target="_blank" rel="noopener noreferrer">Source code</a>}
                  </div>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="project-placeholder">
            <h3>No projects yet</h3>
            <p>Projects this developer publishes will appear here.</p>
          </div>
        )}
      </section>

      <section className="dev-block">
        <h2>Contact</h2>
        <ContactLinks email={d.contact?.email} phone={d.contact?.phone} />
        <SocialLinks socials={d.socials} />
        <ContactActions name={d.name} email={d.contact?.email} whatsapp={d.socials?.whatsapp} />
        <p className="dev-note">
          Review a developer&apos;s work yourself before hiring: TECH BY AFRICA does not verify credentials.
        </p>
      </section>
    </div>
  );
}
