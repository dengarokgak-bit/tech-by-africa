import { projectTypeLabels } from "../hiring/constants";
import type { Client, ClientFilters } from "./types";

export const emptyClientFilters: ClientFilters = {
  query: "",
  country: "all",
  projectType: "all",
  workType: "all",
};

export function filterClients(clients: Client[], f: ClientFilters): Client[] {
  const q = f.query.trim().toLowerCase();
  return clients.filter((c) => {
    if (f.country !== "all" && c.country !== f.country) return false;
    if (f.projectType !== "all" && c.projectType !== f.projectType) return false;
    if (f.workType !== "all" && c.workType !== f.workType && c.workType !== "any") return false;
    if (!q) return true;
    const haystack = [c.name, c.organisation, c.country, c.city, projectTypeLabels[c.projectType], c.details, ...c.skills]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function getClientCountries(clients: Client[]): string[] {
  return [...new Set(clients.map((c) => c.country))].sort();
}
