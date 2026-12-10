"use client";

import { handleFrom } from "./normalize";
import { SOCIAL_PLATFORMS, type SocialHandles, type SocialPlatform } from "./platforms";

interface Props {
  value: SocialHandles;
  onChange: (patch: SocialHandles) => void;
}

/** Render inside a <div className="pb-grid">. */
export function SocialFields({ value, onChange }: Props) {
  return (
    <>
      {SOCIAL_PLATFORMS.map((p) => {
        const current = value[p.id] ?? "";
        const bad = current.trim() !== "" && handleFrom(p.id as SocialPlatform, current) === null;
        return (
          <div key={p.id} className="dev-field">
            <label htmlFor={`soc-${p.id}`}>{p.label}</label>
            <input
              id={`soc-${p.id}`}
              type={p.inputType}
              inputMode={p.inputType === "tel" ? "tel" : undefined}
              placeholder={p.placeholder}
              autoComplete="off"
              value={current}
              onChange={(e) => onChange({ [p.id]: e.target.value })}
            />
            {bad && <p className="pb-error" role="alert">{p.error}</p>}
          </div>
        );
      })}
      <p className="pb-help pb-full">
        Only the boxes you fill in are shown, as buttons on your profile. Clear a box to hide it. Anything shown
        is public, so share only what you are comfortable with.
      </p>
    </>
  );
}
