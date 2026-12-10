import { availabilityLabels, experienceLabels } from "../../constants/developers";
import type { Developer } from "../../types/developer";
import { projectTypeSkills } from "./constants";
import type { ClientNeed } from "./types";

export type MatchNeed = Pick<ClientNeed, "projectType" | "skills" | "workType" | "experience" | "country">;

export interface Match {
  developer: Developer;
  score: number; // 0-100
  reasons: string[];
  caution?: string;
}

const norm = (s: string) => s.trim().toLowerCase();

export function hasCriteria(need: MatchNeed): boolean {
  return (
    need.projectType !== "" ||
    need.skills.length > 0 ||
    need.workType !== "any" ||
    need.experience !== "any" ||
    need.country !== ""
  );
}

/**
 * Rule-based matching. Only criteria the client filled in are scored, and the score
 * is earned points out of the points possible for those criteria.
 * Skills 55, working arrangement 20, country 15, experience 10.
 */
export function rankDevelopers(developers: Developer[], need: MatchNeed): Match[] {
  const hinted =
    need.projectType !== "" && need.projectType !== "other" ? projectTypeSkills[need.projectType] : [];
  const needsSkills = need.skills.length > 0 || hinted.length > 0;

  const matches: Match[] = [];

  for (const d of developers) {
    const have = new Set(d.skills.map(norm));
    const reasons: string[] = [];
    let caution: string | undefined;
    let earned = 0;
    let possible = 0;
    let skillHit = false;

    if (need.skills.length > 0) {
      possible += 55;
      const hit = need.skills.filter((s) => have.has(norm(s)));
      skillHit = hit.length > 0;
      earned += (55 * hit.length) / need.skills.length;
      if (hit.length > 0) reasons.push(`Has ${hit.join(", ")}`);
    } else if (hinted.length > 0) {
      possible += 55;
      const hit = hinted.filter((s) => have.has(norm(s)));
      skillHit = hit.length > 0;
      earned += 55 * Math.min(1, hit.length / 2);
      if (hit.length > 0) reasons.push(`Relevant skills: ${hit.slice(0, 4).join(", ")}`);
    }

    if (d.availability === "unavailable") caution = "Not taking new work right now";

    if (need.workType !== "any") {
      possible += 20;
      if (d.availability === need.workType) {
        earned += 20;
        reasons.push(availabilityLabels[d.availability]);
      }
    } else if (hasCriteria(need)) {
      possible += 20;
      if (d.availability !== "unavailable") {
        earned += 20;
        reasons.push(availabilityLabels[d.availability]);
      }
    }

    if (need.country !== "") {
      possible += 15;
      if (d.country === need.country) {
        earned += 15;
        reasons.push(`Based in ${d.country}`);
      }
    }

    if (need.experience !== "any") {
      possible += 10;
      if (d.experience === need.experience) {
        earned += 10;
        reasons.push(experienceLabels[d.experience]);
      }
    }

    if (needsSkills && !skillHit) continue; // no skill overlap: not a candidate
    const score = possible === 0 ? 0 : Math.round((earned / possible) * 100);
    matches.push({ developer: d, score, reasons, caution });
  }

  return matches.sort((a, b) => b.score - a.score || a.developer.name.localeCompare(b.developer.name));
}
