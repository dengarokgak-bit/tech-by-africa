"use client";

import { useEffect, useRef, useState } from "react";
import { availabilityLabels, experienceLabels } from "../../constants/developers";
import { getInitials } from "../developers/utils";
import { ProfilePreview } from "./ProfilePreview";
import { trustQuestions, type QuestionId } from "./questions";
import {
  emptyDraft,
  type CertificateEntry,
  type EducationEntry,
  type ProfileDraft,
  type ProfileProject,
} from "./types";
import { LocationFields } from "./LocationFields";
import { SkillPicker } from "./SkillPicker";
import { ContactFields } from "../contact/ContactFields";
import { SocialFields } from "../social/SocialFields";
import { AccountCard } from "../account/AccountCard";
import { isSafeUrl, splitList } from "./utils";

const STORAGE_KEY = "tba-profile-draft";
const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const MAX_CV_BYTES = 5 * 1024 * 1024;
const uid = () => Math.random().toString(36).slice(2, 9);

function readDraft(): ProfileDraft | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Partial<ProfileDraft>;
    return {
      ...emptyDraft,
      ...d,
      answers: { ...emptyDraft.answers, ...(d.answers ?? {}) },
      socials: { ...(d.socials ?? {}) },
      projects: Array.isArray(d.projects) ? d.projects : [],
      education: Array.isArray(d.education) ? d.education : [],
      certificates: Array.isArray(d.certificates) ? d.certificates : [],
    };
  } catch {
    return null;
  }
}

function Field({ id, label, help, wide, children }: {
  id: string; label: string; help?: string; wide?: boolean; children: React.ReactNode;
}) {
  return (
    <div className={wide ? "dev-field pb-full" : "dev-field"}>
      <label htmlFor={id}>{label}</label>
      {children}
      {help && <p className="pb-help">{help}</p>}
    </div>
  );
}

export function ProfileBuilder() {
  const [draft, setDraft] = useState<ProfileDraft>(emptyDraft);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [cvName, setCvName] = useState("");
  const [fileError, setFileError] = useState("");
  const [docNames, setDocNames] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const photoRef = useRef<string | null>(null);

  useEffect(() => () => { if (photoRef.current) URL.revokeObjectURL(photoRef.current); }, []);

  const setField = <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));
  const setAnswer = (id: QuestionId, value: string) =>
    setDraft((d) => ({ ...d, answers: { ...d.answers, [id]: value } }));

  const addProject = () => setDraft((d) => ({ ...d, projects: [...d.projects, { id: uid(), title: "", description: "", stack: "", liveUrl: "", sourceUrl: "" }] }));
  const editProject = (id: string, patch: Partial<ProfileProject>) => setDraft((d) => ({ ...d, projects: d.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const removeProject = (id: string) => setDraft((d) => ({ ...d, projects: d.projects.filter((p) => p.id !== id) }));

  const addEducation = () => setDraft((d) => ({ ...d, education: [...d.education, { id: uid(), institution: "", qualification: "", year: "" }] }));
  const editEducation = (id: string, patch: Partial<EducationEntry>) => setDraft((d) => ({ ...d, education: d.education.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  const removeEducation = (id: string) => setDraft((d) => ({ ...d, education: d.education.filter((e) => e.id !== id) }));

  const addCertificate = () => setDraft((d) => ({ ...d, certificates: [...d.certificates, { id: uid(), name: "", issuer: "", year: "" }] }));
  const editCertificate = (id: string, patch: Partial<CertificateEntry>) => setDraft((d) => ({ ...d, certificates: d.certificates.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  const removeCertificate = (id: string) => setDraft((d) => ({ ...d, certificates: d.certificates.filter((c) => c.id !== id) }));

  const onPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setPhotoError("Please choose an image file (JPG, PNG or WebP).");
    if (file.size > MAX_PHOTO_BYTES) return setPhotoError("That image is larger than 2 MB. Please choose a smaller one.");
    if (photoRef.current) URL.revokeObjectURL(photoRef.current);
    const url = URL.createObjectURL(file);
    photoRef.current = url;
    setPhotoUrl(url);
    setPhotoError("");
  };

  const onCv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_CV_BYTES) return setFileError("That CV is larger than 5 MB.");
    setCvName(file.name);
    setFileError("");
  };

  const onDocs = (e: React.ChangeEvent<HTMLInputElement>) =>
    setDocNames(Array.from(e.target.files ?? []).map((f) => f.name));

  const saveDraft = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
      setStatus("Draft saved on this device. Your photo and files are not saved.");
    } catch {
      setStatus("Could not save: this browser is blocking storage.");
    }
  };
  const loadDraft = () => {
    const saved = readDraft();
    if (saved) { setDraft(saved); setStatus("Saved draft loaded."); }
    else setStatus("No saved draft found on this device.");
  };
  const clearAll = () => {
    if (photoRef.current) URL.revokeObjectURL(photoRef.current);
    photoRef.current = null;
    setDraft(emptyDraft); setPhotoUrl(null); setPhotoError(""); setCvName(""); setDocNames([]); setFileError("");
    try { localStorage.removeItem(STORAGE_KEY); } catch { /* storage blocked */ }
    setStatus("Everything cleared.");
  };

  const urlError = (v: string) =>
    v.trim() !== "" && !isSafeUrl(v) ? <p className="pb-error" role="alert">Use a full link starting with https://</p> : null;

  return (
    <div className="pb-layout">
      <form className="pb-form" onSubmit={(e) => e.preventDefault()} noValidate>
        <AccountCard role="developer" />

        <p className="pb-note">
          This is a private draft. Nothing is sent to a server, and files you pick stay in this browser tab.
          Saving to an account and publishing arrive when accounts are built.
        </p>

        <section className="pb-card">
          <h2>Basics</h2>
          <p className="pb-lead">Your photo and name are the first things a client sees.</p>
          <div className="pb-photo">
            {photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photoUrl} alt="Your profile photo preview" />
            ) : (
              <div className="dev-avatar dev-avatar-lg" aria-hidden="true">{getInitials(draft.name) || "?"}</div>
            )}
            <Field id="pb-photo" label="Profile photo" help="JPG, PNG or WebP, up to 2 MB. A clear photo of your face builds trust.">
              <input id="pb-photo" type="file" accept="image/*" onChange={onPhoto} />
              {photoError && <p className="pb-error" role="alert">{photoError}</p>}
            </Field>
          </div>
          <div className="pb-grid" style={{ marginTop: 22 }}>
            <Field id="pb-name" label="Full name">
              <input id="pb-name" value={draft.name} autoComplete="name" onChange={(e) => setField("name", e.target.value)} />
            </Field>
            <Field id="pb-headline" label="Headline" help="For example: Full-stack developer">
              <input id="pb-headline" value={draft.headline} onChange={(e) => setField("headline", e.target.value)} />
            </Field>
            <LocationFields
              country={draft.country}
              city={draft.city}
              onChange={(country, city) => setDraft((d) => ({ ...d, country, city }))}
            />
            <Field id="pb-bio" label="About you" wide help={`${draft.bio.length}/600 characters`}>
              <textarea id="pb-bio" maxLength={600} value={draft.bio} onChange={(e) => setField("bio", e.target.value)} />
            </Field>
          </div>
        </section>

        <section className="pb-card">
          <h2>Skills and availability</h2>
          <p className="pb-lead">Pick your skills from the list, or type your own. Separate languages with commas.</p>
          <div className="pb-grid">
            <div className="dev-field pb-full">
              <SkillPicker value={splitList(draft.skills)} onChange={(list) => setField("skills", list.join(", "))} />
            </div>
            <Field id="pb-exp" label="Experience">
              <select id="pb-exp" value={draft.experience} onChange={(e) => setField("experience", e.target.value as ProfileDraft["experience"])}>
                <option value="">Choose one</option>
                {Object.entries(experienceLabels).map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
              </select>
            </Field>
            <Field id="pb-avail" label="Availability">
              <select id="pb-avail" value={draft.availability} onChange={(e) => setField("availability", e.target.value as ProfileDraft["availability"])}>
                <option value="">Choose one</option>
                {Object.entries(availabilityLabels).map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
              </select>
            </Field>
            <Field id="pb-lang" label="Languages" wide>
              <input id="pb-lang" placeholder="English, Swahili" value={draft.languages} onChange={(e) => setField("languages", e.target.value)} />
            </Field>
          </div>
        </section>

        <section className="pb-card">
          <h2>Contact details</h2>
          <p className="pb-lead">So clients can reach you. Both are optional, and you choose what is shown.</p>
          <div className="pb-grid">
            <ContactFields idPrefix="pb" value={draft} onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))} />
          </div>
        </section>

        <section className="pb-card">
          <h2>Social media <span className="pb-optional">Optional</span></h2>
          <p className="pb-lead">Add the places clients can find you. Skip any you do not use.</p>
          <div className="pb-grid">
            <SocialFields value={draft.socials} onChange={(patch) => setDraft((d) => ({ ...d, socials: { ...d.socials, ...patch } }))} />
          </div>
        </section>

        <section className="pb-card">
          <h2>Build trust with clients</h2>
          <p className="pb-lead">Specific, honest answers help clients decide. These are self-reported and are not verified.</p>
          <div className="pb-grid">
            {trustQuestions.map((q) => (
              <Field key={q.id} id={`pb-q-${q.id}`} label={q.label} help={q.help} wide={q.kind !== "select"}>
                {q.kind === "textarea" ? (
                  <textarea id={`pb-q-${q.id}`} maxLength={500} value={draft.answers[q.id]} onChange={(e) => setAnswer(q.id, e.target.value)} />
                ) : q.kind === "select" ? (
                  <select id={`pb-q-${q.id}`} value={draft.answers[q.id]} onChange={(e) => setAnswer(q.id, e.target.value)}>
                    <option value="">Choose one</option>
                    {q.options?.map((o) => (<option key={o} value={o}>{o}</option>))}
                  </select>
                ) : (
                  <input id={`pb-q-${q.id}`} value={draft.answers[q.id]} onChange={(e) => setAnswer(q.id, e.target.value)} />
                )}
              </Field>
            ))}
          </div>
        </section>

        <section className="pb-card">
          <h2>Projects</h2>
          <p className="pb-lead">Add the work you are proud of. Links must start with https://</p>
          {draft.projects.map((p, i) => (
            <div key={p.id} className="pb-item">
              <div className="pb-item-head">
                <span>Project {i + 1}</span>
                <button type="button" className="pb-remove" onClick={() => removeProject(p.id)}>Remove</button>
              </div>
              <div className="pb-grid">
                <Field id={`${p.id}-t`} label="Title" wide>
                  <input id={`${p.id}-t`} value={p.title} onChange={(e) => editProject(p.id, { title: e.target.value })} />
                </Field>
                <Field id={`${p.id}-d`} label="What it is and what you did" wide>
                  <textarea id={`${p.id}-d`} maxLength={500} value={p.description} onChange={(e) => editProject(p.id, { description: e.target.value })} />
                </Field>
                <Field id={`${p.id}-s`} label="Technologies" wide>
                  <input id={`${p.id}-s`} placeholder="Kotlin, Firebase" value={p.stack} onChange={(e) => editProject(p.id, { stack: e.target.value })} />
                </Field>
                <Field id={`${p.id}-l`} label="Live link">
                  <input id={`${p.id}-l`} type="url" placeholder="https://" value={p.liveUrl} onChange={(e) => editProject(p.id, { liveUrl: e.target.value })} />
                  {urlError(p.liveUrl)}
                </Field>
                <Field id={`${p.id}-c`} label="Source code link">
                  <input id={`${p.id}-c`} type="url" placeholder="https://" value={p.sourceUrl} onChange={(e) => editProject(p.id, { sourceUrl: e.target.value })} />
                  {urlError(p.sourceUrl)}
                </Field>
              </div>
            </div>
          ))}
          <button type="button" className="button-secondary" onClick={addProject}>+ Add a project</button>
        </section>

        <section className="pb-card">
          <h2>CV, education and certificates <span className="pb-optional">Optional</span></h2>
          <p className="pb-lead">Everything in this section is optional. Skip it now and add it later. Attached files are shown in your review only and are not uploaded anywhere yet.</p>
          <div className="pb-grid">
            <Field id="pb-cv" label="CV (optional)" help="PDF or Word, up to 5 MB.">
              <input id="pb-cv" type="file" accept=".pdf,.doc,.docx" onChange={onCv} />
            </Field>
            <Field id="pb-docs" label="Certificates or other documents (optional)" help="PDF or images.">
              <input id="pb-docs" type="file" multiple accept=".pdf,.png,.jpg,.jpeg" onChange={onDocs} />
            </Field>
          </div>
          {fileError && <p className="pb-error" role="alert">{fileError}</p>}

          <h3 className="pb-sub">Education <span className="pb-optional">Optional</span></h3>
          {draft.education.map((e, i) => (
            <div key={e.id} className="pb-item">
              <div className="pb-item-head">
                <span>Education {i + 1}</span>
                <button type="button" className="pb-remove" onClick={() => removeEducation(e.id)}>Remove</button>
              </div>
              <div className="pb-grid">
                <Field id={`${e.id}-i`} label="School or institution">
                  <input id={`${e.id}-i`} value={e.institution} onChange={(ev) => editEducation(e.id, { institution: ev.target.value })} />
                </Field>
                <Field id={`${e.id}-q`} label="Qualification">
                  <input id={`${e.id}-q`} value={e.qualification} onChange={(ev) => editEducation(e.id, { qualification: ev.target.value })} />
                </Field>
                <Field id={`${e.id}-y`} label="Year">
                  <input id={`${e.id}-y`} inputMode="numeric" maxLength={4} value={e.year} onChange={(ev) => editEducation(e.id, { year: ev.target.value })} />
                </Field>
              </div>
            </div>
          ))}
          <button type="button" className="button-secondary" onClick={addEducation}>+ Add education</button>

          <h3 className="pb-sub">Certificates and achievements <span className="pb-optional">Optional</span></h3>
          {draft.certificates.map((c, i) => (
            <div key={c.id} className="pb-item">
              <div className="pb-item-head">
                <span>Certificate {i + 1}</span>
                <button type="button" className="pb-remove" onClick={() => removeCertificate(c.id)}>Remove</button>
              </div>
              <div className="pb-grid">
                <Field id={`${c.id}-n`} label="Name" wide>
                  <input id={`${c.id}-n`} value={c.name} onChange={(ev) => editCertificate(c.id, { name: ev.target.value })} />
                </Field>
                <Field id={`${c.id}-o`} label="Issued by">
                  <input id={`${c.id}-o`} value={c.issuer} onChange={(ev) => editCertificate(c.id, { issuer: ev.target.value })} />
                </Field>
                <Field id={`${c.id}-y`} label="Year">
                  <input id={`${c.id}-y`} inputMode="numeric" maxLength={4} value={c.year} onChange={(ev) => editCertificate(c.id, { year: ev.target.value })} />
                </Field>
              </div>
            </div>
          ))}
          <button type="button" className="button-secondary" onClick={addCertificate}>+ Add certificate</button>
        </section>

        <div className="pb-actions">
          <button type="button" className="button-primary" onClick={saveDraft}>Save draft on this device</button>
          <button type="button" className="button-secondary" onClick={loadDraft}>Load saved draft</button>
          <button type="button" className="button-secondary" onClick={clearAll}>Clear everything</button>
        </div>
        <p className="pb-status" role="status" aria-live="polite">{status}</p>
      </form>

      <ProfilePreview draft={draft} photoUrl={photoUrl} cvName={cvName} docNames={docNames} />
    </div>
  );
}
