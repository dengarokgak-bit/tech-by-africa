"use client";

import { useMemo, useState } from "react";
import { experienceLabels } from "../../constants/developers";
import { ContactFields } from "../contact/ContactFields";
import { AccountCard } from "../account/AccountCard";
import { PhotoPicker } from "../contact/PhotoPicker";
import { getDevelopers } from "../developers/data";
import { LocationFields } from "../profile/LocationFields";
import { SkillPicker } from "../profile/SkillPicker";
import { ClientPreview } from "./ClientPreview";
import { projectTypeLabels, workTypeLabels } from "./constants";
import { MatchCard } from "./MatchCard";
import { hasCriteria, rankDevelopers } from "./match";
import { emptyNeed, type ClientNeed } from "./types";

const STORAGE_KEY = "tba-client-need";

export function HiringBuilder() {
  const [need, setNeed] = useState<ClientNeed>(emptyNeed);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoKey, setPhotoKey] = useState(0);
  const [status, setStatus] = useState("");
  const developers = useMemo(() => getDevelopers(), []);
  const ready = hasCriteria(need);
  const results = useMemo(() => (ready ? rankDevelopers(developers, need) : []), [developers, need, ready]);

  const setField = <K extends keyof ClientNeed>(key: K, value: ClientNeed[K]) =>
    setNeed((n) => ({ ...n, [key]: value }));

  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(need));
      setStatus("Saved on this device. Your photo is not saved.");
    } catch {
      setStatus("Could not save: this browser is blocking storage.");
    }
  };
  const load = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return setStatus("No saved profile found on this device.");
      setNeed({ ...emptyNeed, ...(JSON.parse(raw) as Partial<ClientNeed>) });
      setStatus("Saved profile loaded.");
    } catch {
      setStatus("Could not load the saved profile.");
    }
  };
  const clear = () => {
    setNeed(emptyNeed);
    setPhotoUrl(null);
    setPhotoKey((k) => k + 1);
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* storage blocked */ }
    setStatus("Everything cleared.");
  };

  return (
    <div className="pb-layout">
      <form className="pb-form" onSubmit={(e) => e.preventDefault()} noValidate>
        <AccountCard role="client" />

        <p className="pb-note">
          Accounts and sign-in are not open yet, so this is a private draft in your browser. Nothing is sent to a
          server. When accounts open, this becomes your client profile.
        </p>

        <section className="pb-card">
          <h2>About you</h2>
          <p className="pb-lead">Who is hiring, and where are you based?</p>
          <PhotoPicker key={photoKey} name={need.name} onChange={setPhotoUrl} />
          <div className="pb-grid" style={{ marginTop: 22 }}>
            <div className="dev-field">
              <label htmlFor="hb-name">Your name</label>
              <input id="hb-name" autoComplete="name" value={need.name} onChange={(e) => setField("name", e.target.value)} />
            </div>
            <div className="dev-field">
              <label htmlFor="hb-org">Company or organisation (optional)</label>
              <input id="hb-org" autoComplete="organization" value={need.organisation} onChange={(e) => setField("organisation", e.target.value)} />
            </div>
            <LocationFields
              country={need.country}
              city={need.city}
              onChange={(country, city) => setNeed((n) => ({ ...n, country, city }))}
            />
          </div>
        </section>

        <section className="pb-card">
          <h2>Contact details</h2>
          <p className="pb-lead">So developers can reach you. Both are optional.</p>
          <div className="pb-grid">
            <ContactFields idPrefix="hb" value={need} onChange={(patch) => setNeed((n) => ({ ...n, ...patch }))} />
          </div>
        </section>

        <section className="pb-card">
          <h2>What are you looking for?</h2>
          <p className="pb-lead">Answer what you can. Recommendations update as you go, and every answer is optional.</p>
          <div className="pb-grid">
            <div className="dev-field pb-full">
              <label htmlFor="hb-type">What do you need built?</label>
              <select id="hb-type" value={need.projectType} onChange={(e) => setField("projectType", e.target.value as ClientNeed["projectType"])}>
                {Object.entries(projectTypeLabels).map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
              </select>
            </div>
            <div className="dev-field pb-full">
              <label htmlFor="hb-details">Why are you looking for a developer?</label>
              <textarea id="hb-details" maxLength={600} value={need.details} onChange={(e) => setField("details", e.target.value)} />
              <p className="pb-help">For example: what the project is, who it is for, and when you need it. {need.details.length}/600</p>
            </div>
            <div className="dev-field pb-full">
              <SkillPicker label="Specific skills you need (optional)" value={need.skills} onChange={(list) => setField("skills", list)} />
            </div>
            <div className="dev-field">
              <label htmlFor="hb-work">Working arrangement</label>
              <select id="hb-work" value={need.workType} onChange={(e) => setField("workType", e.target.value as ClientNeed["workType"])}>
                {Object.entries(workTypeLabels).map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
              </select>
            </div>
            <div className="dev-field">
              <label htmlFor="hb-exp">Experience level</label>
              <select id="hb-exp" value={need.experience} onChange={(e) => setField("experience", e.target.value as ClientNeed["experience"])}>
                <option value="any">Any experience</option>
                {Object.entries(experienceLabels).map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
              </select>
            </div>
          </div>
        </section>

        <div className="pb-actions">
          <button type="button" className="button-primary" onClick={save}>Save on this device</button>
          <button type="button" className="button-secondary" onClick={load}>Load saved</button>
          <button type="button" className="button-secondary" onClick={clear}>Clear everything</button>
        </div>
        <p className="pb-status" role="status" aria-live="polite">{status}</p>
      </form>

      <aside className="pb-preview" aria-label="Your profile and recommended developers">
        <ClientPreview need={need} photoUrl={photoUrl} />

        <div className="pv-section">
          <p className="pb-preview-tag">RECOMMENDED FOR YOU</p>
          {!ready && (
            <p className="dev-meta">Tell us what you need on the left, and the best-fit developers will appear here.</p>
          )}
          {ready && results.length === 0 && (
            <p className="dev-meta">No developer fits yet. Try fewer skills, another country, or &ldquo;Any arrangement&rdquo;.</p>
          )}
          {results.length > 0 && (
            <>
              <p className="pb-help" style={{ marginBottom: 16 }}>
                {results.length} {results.length === 1 ? "developer" : "developers"} found, best match first.
              </p>
              <div className="mt-list">
                {results.slice(0, 6).map((m) => (<MatchCard key={m.developer.id} match={m} />))}
              </div>
              <p className="pb-help" style={{ marginTop: 18 }}>
                Match scores compare your answers with what developers wrote in their own profiles. They are not
                verified and do not guarantee quality. Review a developer&apos;s work before hiring.
              </p>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}
