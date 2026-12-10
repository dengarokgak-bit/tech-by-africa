import { experienceLabels } from "../../constants/developers";
import { ContactLinks } from "../contact/ContactLinks";
import { isValidEmail, isValidPhone } from "../contact/validate";
import { getInitials } from "../developers/utils";
import { projectTypeLabels, workTypeLabels } from "./constants";
import type { ClientNeed } from "./types";

export function ClientPreview({ need, photoUrl }: { need: ClientNeed; photoUrl: string | null }) {
  const hasName = need.name.trim() !== "";
  const place = [need.city.trim(), need.country.trim()].filter(Boolean).join(", ");
  const email = need.showEmail && isValidEmail(need.email) ? need.email : "";
  const phone = need.showPhone && isValidPhone(need.phone) ? need.phone : "";
  const hidden =
    (need.email.trim() !== "" && !email) || (need.phone.trim() !== "" && !phone);

  return (
    <section className="cp-card" aria-label="Your client profile">
      <p className="pb-preview-tag">YOUR CLIENT PROFILE &middot; ONLY YOU CAN SEE THIS</p>
      <div className="dev-profile-head" style={{ margin: 0 }}>
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="pv-photo" src={photoUrl} alt="Your profile photo" />
        ) : (
          <div className="dev-avatar dev-avatar-lg" aria-hidden="true">{hasName ? getInitials(need.name) : "?"}</div>
        )}
        <div>
          <h3 className="pv-name">{hasName ? need.name : "Your name"}</h3>
          <p className="dev-meta">{[need.organisation.trim(), place].filter(Boolean).join(" · ") || "Your company and location"}</p>
        </div>
      </div>

      {(email || phone || hidden) && (
        <div className="pv-section">
          <h4>Contact</h4>
          <ContactLinks email={email} phone={phone} />
          {hidden && <p className="pb-help">Some details are hidden or invalid, so visitors will not see them.</p>}
        </div>
      )}

      {(need.projectType !== "" || need.workType !== "any" || need.experience !== "any") && (
        <div className="pv-section">
          <h4>Looking for</h4>
          <p className="dev-bio" style={{ margin: 0 }}>
            {projectTypeLabels[need.projectType]}
            {need.workType !== "any" && ` · ${workTypeLabels[need.workType]}`}
            {need.experience !== "any" && ` · ${experienceLabels[need.experience]}`}
          </p>
        </div>
      )}

      {need.details.trim() && (
        <div className="pv-section">
          <h4>Why I am hiring</h4>
          <p className="dev-bio" style={{ margin: 0 }}>{need.details}</p>
        </div>
      )}

      {need.skills.length > 0 && (
        <div className="pv-section">
          <h4>Skills needed</h4>
          <ul className="dev-chips" style={{ marginTop: 0 }}>
            {need.skills.map((s) => (<li key={s} className="dev-chip">{s}</li>))}
          </ul>
        </div>
      )}
    </section>
  );
}
