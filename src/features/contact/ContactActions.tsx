"use client";

import { useId, useState } from "react";
import { handleFrom } from "../social/normalize";
import { isValidEmail } from "./validate";

type Mode = "message" | "invite";

interface Props {
  name: string;
  email?: string;
  whatsapp?: string;
}

export function ContactActions({ name, email, whatsapp }: Props) {
  const first = name.split(" ")[0] || "there";
  const defaults: Record<Mode, string> = {
    message: `Hi ${first}, I found your profile on TECH BY AFRICA and wanted to get in touch.`,
    invite: `Hi ${first}, I found your profile on TECH BY AFRICA and I would like to invite you to collaborate on a project. Are you open to a quick chat?`,
  };

  const [mode, setMode] = useState<Mode | null>(null);
  const [text, setText] = useState("");
  const [from, setFrom] = useState("");
  const [note, setNote] = useState("");
  const uid = useId();

  const mail = email && isValidEmail(email) ? email.trim() : "";
  const wa = handleFrom("whatsapp", whatsapp);

  const toggle = (m: Mode) => {
    if (mode === m) return setMode(null);
    setMode(m);
    setText(defaults[m]);
    setNote("");
  };

  const full = from.trim() ? `${text.trim()}\n\nFrom ${from.trim()}` : text.trim();
  const subject = mode === "invite" ? "Collaboration invite from TECH BY AFRICA" : "Message from TECH BY AFRICA";
  const mailHref = `mailto:${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(full)}`;
  const waHref = wa ? `https://wa.me/${wa.replace("+", "")}?text=${encodeURIComponent(full)}` : "";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
      setNote("Message copied. Paste it into their LinkedIn, Telegram, Instagram or TikTok.");
    } catch {
      setNote("Could not copy automatically. Select the message text and copy it yourself.");
    }
  };

  const panelId = `${uid}-panel`;
  const hasChannel = Boolean(mail || wa);

  return (
    <div>
      <div className="hero-actions">
        <button type="button" className="button-secondary" aria-expanded={mode === "message"} aria-controls={panelId} onClick={() => toggle("message")}>
          Send a message
        </button>
        <button type="button" className="button-primary" aria-expanded={mode === "invite"} aria-controls={panelId} onClick={() => toggle("invite")}>
          Invite to collaborate
        </button>
      </div>

      {mode && (
        <div id={panelId} className="inv-panel">
          {!hasChannel ? (
            <p className="dev-note" style={{ margin: 0 }}>
              {first} has not shared an email or WhatsApp number yet, so there is nowhere to send this. Try
              their social media buttons above if they have any, or come back later: in-site messaging
              arrives with accounts.
            </p>
          ) : (
            <>
              <div className="dev-field">
                <label htmlFor={`${uid}-from`}>Your name (optional)</label>
                <input id={`${uid}-from`} autoComplete="name" value={from} onChange={(e) => setFrom(e.target.value)} />
              </div>
              <div className="dev-field" style={{ marginTop: 14 }}>
                <label htmlFor={`${uid}-text`}>Your message</label>
                <textarea id={`${uid}-text`} maxLength={600} value={text} onChange={(e) => setText(e.target.value)} />
              </div>
              <div className="hero-actions" style={{ marginTop: 16 }}>
                {mail && <a className="button-primary" href={mailHref}>Send by email</a>}
                {wa && <a className="button-primary" href={waHref} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>}
                <button type="button" className="button-secondary" onClick={copy}>Copy message</button>
              </div>
              <p className="pb-help" style={{ marginTop: 12 }} role="status" aria-live="polite">
                {note || "This opens your own email app or WhatsApp with the message ready. TECH BY AFRICA does not send or store it."}
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
