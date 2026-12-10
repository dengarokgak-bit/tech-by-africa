import type { Client } from "./types";
import { sampleClients } from "./sample-clients";

// The only place that knows where client data comes from.
// Phase 4 switches these two functions to Supabase; pages stay unchanged.
export function getClients(): Client[] {
  return sampleClients;
}

export function getClientBySlug(slug: string): Client | undefined {
  return sampleClients.find((c) => c.slug === slug);
}
