import type { Availability, ExperienceLevel } from "../../types/developer";
import type { QuestionId } from "./questions";
import type { SocialHandles } from "../social/platforms";

export interface ProfileProject {
  id: string;
  title: string;
  description: string;
  stack: string; // comma-separated
  liveUrl: string;
  sourceUrl: string;
}

export interface EducationEntry {
  id: string;
  institution: string;
  qualification: string;
  year: string;
}

export interface CertificateEntry {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface ProfileDraft {
  name: string;
  headline: string;
  country: string;
  city: string;
  bio: string;
  email: string;
  phone: string;
  showEmail: boolean;
  showPhone: boolean;
  socials: SocialHandles;
  skills: string; // comma-separated
  languages: string; // comma-separated
  experience: ExperienceLevel | "";
  availability: Availability | "";
  answers: Record<QuestionId, string>;
  projects: ProfileProject[];
  education: EducationEntry[];
  certificates: CertificateEntry[];
}

export const emptyDraft: ProfileDraft = {
  name: "",
  headline: "",
  country: "",
  city: "",
  bio: "",
  email: "",
  phone: "",
  showEmail: true,
  showPhone: true,
  socials: {},
  skills: "",
  languages: "",
  experience: "",
  availability: "",
  answers: { yearsBuilding: "", proudestProject: "", clientCommunication: "", responseTime: "", workingHours: "" },
  projects: [],
  education: [],
  certificates: [],
};
