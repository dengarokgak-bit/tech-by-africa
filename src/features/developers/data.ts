import type { Developer } from "../../types/developer";
import { sampleDevelopers } from "./sample-developers";

// The only place that knows where developer data comes from.
// In Phase 4 these two functions switch to Supabase queries; pages stay unchanged.
export function getDevelopers(): Developer[] {
  return sampleDevelopers;
}

export function getDeveloperBySlug(slug: string): Developer | undefined {
  return sampleDevelopers.find((d) => d.slug === slug);
}
