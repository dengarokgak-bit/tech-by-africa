import { socialLinks } from "./normalize";
import type { SocialHandles } from "./platforms";

export function SocialLinks({ socials }: { socials?: SocialHandles }) {
  const links = socialLinks(socials);
  if (links.length === 0) return null;
  return (
    <ul className="sl-list" aria-label="Social media">
      {links.map((l) => (
        <li key={l.platform}>
          <a className="button-secondary" href={l.href} target="_blank" rel="noopener noreferrer">
            {l.label} ↗
          </a>
        </li>
      ))}
    </ul>
  );
}
