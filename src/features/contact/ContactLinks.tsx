import { isValidEmail, isValidPhone, telHref } from "./validate";

interface Props {
  email?: string;
  phone?: string;
}

/** Shows only values that pass validation, as tap-to-email and tap-to-call links. */
export function ContactLinks({ email, phone }: Props) {
  const e = email && isValidEmail(email) ? email.trim() : "";
  const p = phone && isValidPhone(phone) ? phone.trim() : "";
  if (!e && !p) return null;
  return (
    <ul className="pv-list" style={{ marginBottom: 18 }}>
      {e && (
        <li>
          <span className="dev-meta">Email: </span>
          <a className="text-link" href={`mailto:${e}`}>{e}</a>
        </li>
      )}
      {p && (
        <li>
          <span className="dev-meta">Phone: </span>
          <a className="text-link" href={telHref(p)}>{p}</a>
        </li>
      )}
    </ul>
  );
}
