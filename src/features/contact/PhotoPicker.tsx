"use client";

import { useEffect, useRef, useState } from "react";
import { getInitials } from "../developers/utils";

const MAX_BYTES = 2 * 1024 * 1024;

interface Props {
  name: string;
  onChange: (url: string | null) => void;
}

/** Photo stays in this browser tab only. It is not uploaded anywhere. */
export function PhotoPicker({ name, onChange }: Props) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const ref = useRef<string | null>(null);

  useEffect(() => () => { if (ref.current) URL.revokeObjectURL(ref.current); }, []);

  const set = (next: string | null) => {
    if (ref.current) URL.revokeObjectURL(ref.current);
    ref.current = next;
    setUrl(next);
    onChange(next);
  };

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose an image file (JPG, PNG or WebP).");
    if (file.size > MAX_BYTES) return setError("That image is larger than 2 MB. Please choose a smaller one.");
    setError("");
    set(URL.createObjectURL(file));
  };

  return (
    <div className="pb-photo">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="Your profile photo preview" />
      ) : (
        <div className="dev-avatar dev-avatar-lg" aria-hidden="true">{getInitials(name) || "?"}</div>
      )}
      <div className="dev-field">
        <label htmlFor="photo-input">Profile photo</label>
        <input id="photo-input" type="file" accept="image/*" onChange={pick} />
        <p className="pb-help">JPG, PNG or WebP, up to 2 MB. Shown in your review only for now.</p>
        {url && <button type="button" className="pb-remove" onClick={() => set(null)}>Remove photo</button>}
        {error && <p className="pb-error" role="alert">{error}</p>}
      </div>
    </div>
  );
}
