import type { ExperienceLevel } from "../../types/developer";

export type WorkType = "any" | "freelance" | "contract" | "full-time";
export type ProjectType =
  | "" | "website" | "mobile-app" | "mobile-game" | "backend" | "ai-data" | "design" | "security" | "other";

export interface ClientNeed {
  name: string;
  organisation: string;
  country: string;
  city: string;
  email: string;
  phone: string;
  showEmail: boolean;
  showPhone: boolean;
  projectType: ProjectType;
  skills: string[];
  workType: WorkType;
  experience: ExperienceLevel | "any";
  details: string;
}

export const emptyNeed: ClientNeed = {
  name: "",
  organisation: "",
  country: "",
  city: "",
  email: "",
  phone: "",
  showEmail: true,
  showPhone: true,
  projectType: "",
  skills: [],
  workType: "any",
  experience: "any",
  details: "",
};
