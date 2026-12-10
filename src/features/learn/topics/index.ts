import type { Topic } from "../types";
import { artificialIntelligence } from "./artificial-intelligence";
import { databases } from "./databases";
import { softwareDevelopment } from "./software-development";

export const topics: Topic[] = [softwareDevelopment, artificialIntelligence, databases];

export function getTopic(slug: string): Topic | undefined {
  return topics.find((t) => t.slug === slug);
}
