"use client";

import { isValidEmail, isValidPhone } from "./validate";

export interface ContactValue {
  email: string;
  phone: string;
  showEmail: boolean;
  showPhone: boolean;
}

interface Props {
  value: ContactValue;
  onChange: (patch: Partial<ContactValue>) => void;
  idPrefix: string;
}

/** Render inside a <div className="pb-grid">. */
export function ContactFields({ value, onChange, idPrefix }: Props) {
  const emailBad = value.email.trim() !== "" && !isValidEmail(value.email);
  const phoneBad = value.phone.trim() !== "" && !isValidPhone(value.phone);

  return (
    <>
      <div className="dev-field">
        <label htmlFor={`${idPrefix}-email`}>Email</label>
        <input
          id={`${idPrefix}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={value.email}
          onChange={(e) => onChange({ email: e.target.value })}
        />
        {emailBad && <p className="pb-error" role="alert">Enter a valid email address, like name@example.com</p>}
        <label className="pb-check pb-consent">
          <input type="checkbox" checked={value.showEmail} onChange={(e) => onChange({ showEmail: e.target.checked })} />
          <span>Show my email on my profile</span>
        </label>
      </div>

      <div className="dev-field">
        <label htmlFor={`${idPrefix}-phone`}>Phone or WhatsApp number</label>
        <input
          id={`${idPrefix}-phone`}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+254 712 345 678"
          value={value.phone}
          onChange={(e) => onChange({ phone: e.target.value })}
        />
        {phoneBad && <p className="pb-error" role="alert">Use digits with an optional + and country code, like +254 712 345 678</p>}
        <label className="pb-check pb-consent">
          <input type="checkbox" checked={value.showPhone} onChange={(e) => onChange({ showPhone: e.target.checked })} />
          <span>Show my phone on my profile</span>
        </label>
      </div>

      <p className="pb-help pb-full">
        Anything you choose to show can be seen by every visitor, including people who may send unwanted
        messages or scams. Share only what you are comfortable with. Untick a box any time to hide it.
      </p>
    </>
  );
}
