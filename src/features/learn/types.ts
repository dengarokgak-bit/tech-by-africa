export type Level = "Beginner" | "Intermediate" | "Advanced";

export interface Topic {
  slug: string;
  title: string;
  icon: string;
  summary: string;
  whatIs: string[];
  analogy: string;
  terms: { term: string; meaning: string }[];
  history: { year: string; title: string; text: string }[];
  build: { title: string; text: string }[];
  careers: { title: string; does: string; skills: string[] }[];
  careerNote: string;
  projects: { level: Level; title: string; text: string; skills: string[] }[];
  stories: { title: string; text: string }[];
  resources: { name: string; url: string; note: string }[];
  closing?: { title: string; text: string };
}
