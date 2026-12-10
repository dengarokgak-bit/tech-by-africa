import type { ClientNeed, ProjectType, WorkType } from "../hiring/types";

type ContactKeys = "email" | "phone" | "showEmail" | "showPhone";

/** A client is a hiring need plus an id and URL slug. Contact details are optional. */
export type Client = Omit<ClientNeed, ContactKeys> &
  Partial<Pick<ClientNeed, ContactKeys>> & { id: string; slug: string };

export interface ClientFilters {
  query: string;
  country: string; // "all" or a country name
  projectType: ProjectType | "all";
  workType: WorkType | "all";
}
