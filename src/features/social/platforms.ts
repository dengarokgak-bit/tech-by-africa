export type SocialPlatform =
  | "linkedin" | "whatsapp" | "telegram" | "instagram" | "tiktok" | "github" | "website";

/** Raw values as the person typed them (a username, a number or a link). */
export type SocialHandles = Partial<Record<SocialPlatform, string>>;

export interface PlatformInfo {
  id: SocialPlatform;
  label: string;
  placeholder: string;
  error: string;
  inputType: "text" | "tel" | "url";
}

export const SOCIAL_PLATFORMS: PlatformInfo[] = [
  { id: "linkedin", label: "LinkedIn", placeholder: "your-name or linkedin.com/in/your-name", inputType: "text",
    error: "Use your LinkedIn profile link (linkedin.com/in/your-name) or just the name part." },
  { id: "whatsapp", label: "WhatsApp number", placeholder: "+254 712 345 678", inputType: "tel",
    error: "Include your country code, like +254 712 345 678." },
  { id: "telegram", label: "Telegram", placeholder: "@username", inputType: "text",
    error: "Telegram usernames are 5 to 32 letters, numbers or underscores." },
  { id: "instagram", label: "Instagram", placeholder: "@username", inputType: "text",
    error: "Use your Instagram username or profile link." },
  { id: "tiktok", label: "TikTok", placeholder: "@username", inputType: "text",
    error: "Use your TikTok username or profile link." },
  { id: "github", label: "GitHub", placeholder: "username or github.com/username", inputType: "text",
    error: "Use your GitHub username or profile link." },
  { id: "website", label: "Website", placeholder: "https://yoursite.com", inputType: "url",
    error: "Use a full link starting with https://" },
];
