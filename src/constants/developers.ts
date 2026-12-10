import type { Availability, ExperienceLevel } from "../types/developer";

export const availabilityLabels: Record<Availability, string> = {
  freelance: "Open to freelance",
  contract: "Available for contracts",
  "full-time": "Open to full-time roles",
  unavailable: "Not taking new work",
};

export const experienceLabels: Record<ExperienceLevel, string> = {
  junior: "Junior (0-2 years)",
  mid: "Mid-level (3-5 years)",
  senior: "Senior (6+ years)",
};