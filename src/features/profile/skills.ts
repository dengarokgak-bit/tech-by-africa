export const skillGroups: { label: string; skills: string[] }[] = [
  { label: "Languages", skills: ["JavaScript", "TypeScript", "Python", "Java", "Kotlin", "Swift", "Dart", "PHP", "C#", "C++", "C", "Go", "Rust", "Ruby", "SQL", "Bash"] },
  { label: "Web and frontend", skills: ["React", "Next.js", "Vue", "Angular", "Svelte", "HTML", "CSS", "Tailwind CSS", "Accessibility", "WordPress", "Shopify"] },
  { label: "Backend and data", skills: ["Node.js", "Express", "Django", "Flask", "Laravel", "Spring Boot", "ASP.NET", "GraphQL", "REST APIs", "PostgreSQL", "MySQL", "MongoDB", "Redis", "Supabase", "Firebase"] },
  { label: "Mobile and games", skills: ["Android", "iOS", "Flutter", "React Native", "Jetpack Compose", "Unity", "Unreal Engine", "Godot", "Game design"] },
  { label: "Cloud and DevOps", skills: ["AWS", "Google Cloud", "Azure", "Docker", "Kubernetes", "Linux", "Git", "CI/CD", "Terraform"] },
  { label: "AI and data", skills: ["Machine learning", "Data analysis", "Data engineering", "Computer vision", "NLP", "TensorFlow", "PyTorch", "Power BI"] },
  { label: "Design", skills: ["UI/UX", "Figma", "Design systems", "Prototyping", "Brand design", "Motion design"] },
  { label: "Security and other", skills: ["Cybersecurity", "Penetration testing", "Blockchain", "Embedded systems", "IoT", "QA and testing", "Technical writing", "Product management"] },
];

export const allSkills: string[] = skillGroups.flatMap((g) => g.skills);
