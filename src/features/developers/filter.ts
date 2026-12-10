import type { Developer, DeveloperFilters } from "../../types/developer";

export const emptyFilters: DeveloperFilters = {
  query: "",
  country: "all",
  skill: "all",
  experience: "all",
  availability: "all",
};

export function filterDevelopers(developers: Developer[], f: DeveloperFilters): Developer[] {
  const q = f.query.trim().toLowerCase();
  return developers.filter((d) => {
    if (f.country !== "all" && d.country !== f.country) return false;
    if (f.skill !== "all" && !d.skills.includes(f.skill)) return false;
    if (f.experience !== "all" && d.experience !== f.experience) return false;
    if (f.availability !== "all" && d.availability !== f.availability) return false;
    if (!q) return true;
    const haystack = [d.name, d.headline, d.country, ...d.skills].join(" ").toLowerCase();
    return haystack.includes(q);
  });
}

export function getFilterOptions(developers: Developer[]) {
  const countries = [...new Set(developers.map((d) => d.country))].sort();
  const skills = [...new Set(developers.flatMap((d) => d.skills))].sort();
  return { countries, skills };
}