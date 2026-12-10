import type { SocialHandles } from "../features/social/platforms";

export type Availability = "freelance" | "contract" | "full-time" | "unavailable";
export type ExperienceLevel = "junior" | "mid" | "senior";

export interface DeveloperProject {
  id: string;
  title: string;
  summary: string;
  stack: string[];
  liveUrl?: string;
  sourceUrl?: string;
}

export interface Developer {
  id: string;
  slug: string;
  name: string;
  headline: string;
  country: string;
  bio: string;
  city?: string;
  /** Contact details the developer chose to show. Never invent these for sample data. */
  contact?: { email?: string; phone?: string };
  /** Social profiles the developer chose to show (usernames, a WhatsApp number or links). */
  socials?: SocialHandles;
  /** Short achievement stats shown as fact cards, e.g. "20 websites". */
  highlights?: string[];
  languages?: string[];
  /** What this developer can help with, e.g. "Build a booking system". */
  services?: string[];
  /** Public links the developer chooses to show. Only https URLs. */
  links?: { github?: string; linkedin?: string; website?: string };
  skills: string[];
  experience: ExperienceLevel;
  availability: Availability;
  projects: DeveloperProject[];
  /** True for demonstration data. Must be shown as sample in the UI. */
  isSample: boolean;
}

export interface DeveloperFilters {
  query: string;
  country: string; // "all" or a country name
  skill: string; // "all" or a skill name
  experience: ExperienceLevel | "all";
  availability: Availability | "all";
}