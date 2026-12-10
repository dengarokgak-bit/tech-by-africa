import type { ProjectType, WorkType } from "./types";

export const projectTypeLabels: Record<ProjectType, string> = {
  "": "Not sure yet",
  website: "A website or web app",
  "mobile-app": "A mobile app",
  "mobile-game": "A mobile game",
  backend: "Backend or API work",
  "ai-data": "AI or data work",
  design: "UI/UX design",
  security: "Cybersecurity",
  other: "Something else",
};

export const workTypeLabels: Record<WorkType, string> = {
  any: "Any arrangement",
  freelance: "Freelance (one project)",
  contract: "Contract (fixed period)",
  "full-time": "Full-time employee",
};

/** Skills that usually signal a fit for each kind of project. */
export const projectTypeSkills: Record<Exclude<ProjectType, "" | "other">, string[]> = {
  website: ["React", "Next.js", "JavaScript", "TypeScript", "HTML", "CSS", "Tailwind CSS", "WordPress", "Node.js"],
  "mobile-app": ["Android", "iOS", "Flutter", "React Native", "Kotlin", "Swift", "Java", "Firebase"],
  "mobile-game": ["Unity", "Android", "Godot", "Unreal Engine", "Game design", "C#", "Kotlin", "Java"],
  backend: ["Node.js", "REST APIs", "PostgreSQL", "MySQL", "Python", "Django", "SQL", "Docker", "Express"],
  "ai-data": ["Machine learning", "AI/ML", "Data analysis", "Data engineering", "Python", "SQL", "TensorFlow", "PyTorch"],
  design: ["UI/UX", "Figma", "Design systems", "Prototyping", "Brand design"],
  security: ["Cybersecurity", "Penetration testing", "Linux"],
};
