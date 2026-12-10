import { availabilityLabels, experienceLabels } from "../../constants/developers";
import { getInitials } from "../developers/utils";
import { trustQuestions } from "./questions";
import type { ProfileDraft } from "./types";
import { ContactLinks } from "../contact/ContactLinks";
import { socialLinks } from "../social/normalize";
import { SocialLinks } from "../social/SocialLinks";
import { isValidEmail, isValidPhone } from "../contact/validate";
import { isSafeUrl, splitList } from "./utils";

interface Props {
  draft: ProfileDraft;
  photoUrl: string | null;
  cvName: string;
  docNames: string[];
}

export function ProfilePreview({ draft, photoUrl, cvName, docNames }: Props) {
  const skills = splitList(draft.skills);
  const languages = splitList(draft.languages);
  const hasName = draft.name.trim() !== "";
  const place = [draft.city.trim(), draft.country.trim()].filter(Boolean).join(", ");
  const answered = trustQuestions.filter((q) => draft.answers[q.id].trim() !== "");
  const projects = draft.projects.filter((p) => p.title.trim() !== "");
  const education = draft.education.filter((e) => e.institution.trim() || e.qualification.trim());
  const certificates = draft.certificates.filter((c) => c.name.trim());

  const shownEmail = draft.showEmail && isValidEmail(draft.email) ? draft.email : "";
  const shownPhone = draft.showPhone && isValidPhone(draft.phone) ? draft.phone : "";
  const contactHidden =
    (draft.email.trim() !== "" && !shownEmail) || (draft.phone.trim() !== "" && !shownPhone);

  return (
    <aside className="pb-preview" aria-label="Profile review">
      <p className="pb-preview-tag">REVIEW &middot; ONLY YOU CAN SEE THIS</p>

      <div className="dev-profile-head" style={{ margin: 0 }}>
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="pv-photo" src={photoUrl} alt="Your profile photo" />
        ) : (
          <div className="dev-avatar dev-avatar-lg" aria-hidden="true">
            {hasName ? getInitials(draft.name) : "?"}
          </div>
        )}
        <div>
          <h3 className="pv-name">{hasName ? draft.name : "Your name"}</h3>
          <p className="dev-meta">
            {[draft.headline.trim() || "Your headline", place].filter(Boolean).join(" · ")}
          </p>
          {draft.experience && <p className="dev-meta">{experienceLabels[draft.experience]}</p>}
          {draft.availability && (
            <p className="dev-status" style={{ margin: "8px 0 0" }}>{availabilityLabels[draft.availability]}</p>
          )}
        </div>
      </div>

      {draft.bio.trim() && (
        <section className="pv-section">
          <h4>About</h4>
          <p className="dev-bio">{draft.bio}</p>
        </section>
      )}

      {(shownEmail || shownPhone || contactHidden) && (
        <section className="pv-section">
          <h4>Contact</h4>
          <ContactLinks email={shownEmail} phone={shownPhone} />
          {contactHidden && <p className="pb-help">Some details are hidden or invalid, so visitors will not see them.</p>}
        </section>
      )}

      {socialLinks(draft.socials).length > 0 && (
        <section className="pv-section">
          <h4>Find me on</h4>
          <SocialLinks socials={draft.socials} />
        </section>
      )}

      {skills.length > 0 && (
        <section className="pv-section">
          <h4>Skills</h4>
          <ul className="dev-chips" style={{ marginTop: 0 }}>
            {skills.map((s) => (<li key={s} className="dev-chip">{s}</li>))}
          </ul>
          {languages.length > 0 && <p className="dev-meta" style={{ marginTop: 12 }}>Languages: {languages.join(", ")}</p>}
        </section>
      )}

      {answered.length > 0 && (
        <section className="pv-section">
          <h4>In their own words</h4>
          <dl className="pv-qa">
            {answered.map((q) => (
              <div key={q.id}>
                <dt>{q.label}</dt>
                <dd>{draft.answers[q.id]}</dd>
              </div>
            ))}
          </dl>
          <p className="pb-help">Self-reported. TECH BY AFRICA does not verify these answers.</p>
        </section>
      )}

      {projects.length > 0 && (
        <section className="pv-section">
          <h4>Projects</h4>
          <ul className="pv-list">
            {projects.map((p) => (
              <li key={p.id}>
                <strong>{p.title}</strong>
                {p.description.trim() && <p className="dev-meta">{p.description}</p>}
                {splitList(p.stack).length > 0 && (
                  <ul className="dev-chips">
                    {splitList(p.stack).map((s) => (<li key={s} className="dev-chip">{s}</li>))}
                  </ul>
                )}
                <div className="dev-project-links">
                  {isSafeUrl(p.liveUrl) && <a className="text-link" href={p.liveUrl} target="_blank" rel="noopener noreferrer">Live site</a>}
                  {isSafeUrl(p.sourceUrl) && <a className="text-link" href={p.sourceUrl} target="_blank" rel="noopener noreferrer">Source code</a>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(education.length > 0 || certificates.length > 0 || cvName || docNames.length > 0) && (
        <section className="pv-section">
          <h4>Education and credentials</h4>
          <ul className="pv-list">
            {education.map((e) => (
              <li key={e.id}>
                {[e.qualification.trim(), e.institution.trim()].filter(Boolean).join(", ")}
                {e.year.trim() && <span className="dev-meta"> ({e.year})</span>}
              </li>
            ))}
            {certificates.map((c) => (
              <li key={c.id}>
                {c.name}
                {(c.issuer.trim() || c.year.trim()) && (
                  <span className="dev-meta"> ({[c.issuer.trim(), c.year.trim()].filter(Boolean).join(", ")})</span>
                )}
              </li>
            ))}
            {cvName && <li>CV attached: {cvName}</li>}
            {docNames.map((n) => (<li key={n}>Document attached: {n}</li>))}
          </ul>
          <p className="pb-help">Attached files are not uploaded anywhere yet.</p>
        </section>
      )}
    </aside>
  );
}
