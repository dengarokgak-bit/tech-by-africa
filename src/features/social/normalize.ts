import { cleanPhone } from "../contact/validate";
import { SOCIAL_PLATFORMS, type SocialHandles, type SocialPlatform } from "./platforms";

const HOSTS: Partial<Record<SocialPlatform, string[]>> = {
  linkedin: ["linkedin.com"],
  telegram: ["t.me", "telegram.me"],
  instagram: ["instagram.com"],
  tiktok: ["tiktok.com"],
  github: ["github.com"],
};

const PATTERNS: Partial<Record<SocialPlatform, RegExp>> = {
  linkedin: /^[A-Za-z0-9_-]{3,100}$/,
  telegram: /^[A-Za-z][A-Za-z0-9_]{4,31}$/,
  instagram: /^(?!.*\.\.)[A-Za-z0-9._]{1,30}$/,
  tiktok: /^[A-Za-z0-9._]{2,24}$/,
  github: /^[A-Za-z0-9][A-Za-z0-9-]{0,38}$/,
};

/** undefined: not URL-shaped. null: URL-shaped but wrong or invalid. string: the handle inside it. */
function fromUrl(platform: SocialPlatform, raw: string): string | null | undefined {
  const hosts = HOSTS[platform];
  if (!hosts) return undefined;
  const hasScheme = /^https?:\/\//i.test(raw);
  const bare = raw.toLowerCase().replace(/^www\./, "");
  if (!hasScheme && !hosts.some((h) => bare.startsWith(`${h}/`))) return undefined;
  let url: URL;
  try {
    url = new URL(hasScheme ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  if (!hosts.includes(url.hostname.toLowerCase().replace(/^www\./, ""))) return null;
  const seg = url.pathname.split("/").filter(Boolean);
  if (platform === "linkedin") return seg[0] === "in" && seg[1] ? seg[1] : null;
  if (platform === "tiktok") return seg[0]?.startsWith("@") ? seg[0].slice(1) : null;
  return seg[0] ?? null;
}

/** Returns a clean, safe handle, or null if the input is empty or invalid. */
export function handleFrom(platform: SocialPlatform, input: string | undefined): string | null {
  const raw = (input ?? "").trim();
  if (!raw) return null;

  if (platform === "whatsapp") {
    const c = cleanPhone(raw);
    return /^\+\d{8,15}$/.test(c) ? c : null;
  }
  if (platform === "website") {
    try {
      const u = new URL(raw);
      const ok = u.protocol === "https:" && u.hostname.includes(".") && !u.username && !u.password;
      return ok ? u.href : null;
    } catch {
      return null;
    }
  }

  const viaUrl = fromUrl(platform, raw);
  const candidate = viaUrl !== undefined ? viaUrl : raw.replace(/^@/, "");
  if (!candidate) return null;
  return PATTERNS[platform]?.test(candidate) ? candidate : null;
}

export function socialUrl(platform: SocialPlatform, handle: string): string {
  switch (platform) {
    case "linkedin": return `https://www.linkedin.com/in/${handle}`;
    case "whatsapp": return `https://wa.me/${handle.replace("+", "")}`;
    case "telegram": return `https://t.me/${handle}`;
    case "instagram": return `https://www.instagram.com/${handle}`;
    case "tiktok": return `https://www.tiktok.com/@${handle}`;
    case "github": return `https://github.com/${handle}`;
    case "website": return handle;
  }
}

/** Only values that pass validation become links, so a bad value can never turn into a link. */
export function socialLinks(socials: SocialHandles | undefined) {
  const out: { platform: SocialPlatform; label: string; href: string }[] = [];
  for (const p of SOCIAL_PLATFORMS) {
    const h = handleFrom(p.id, socials?.[p.id]);
    if (h) out.push({ platform: p.id, label: p.id === "whatsapp" ? "WhatsApp" : p.label, href: socialUrl(p.id, h) });
  }
  return out;
}
