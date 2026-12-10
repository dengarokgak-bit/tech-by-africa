"use server";

import { createClient } from "./server";
import type { ProfileDraft } from "../../features/profile/types";

export async function saveProfileToServer(draft: ProfileDraft, userId: string) {
  const supabase = await createClient();

  // Check if profile already exists
  const { data: existing, error: fetchError } = await supabase
    .from("developer_profiles")
    .select("user_id")
    .eq("user_id", userId)
    .single();

  if (fetchError && fetchError.code !== "PGRST116") {
    throw new Error(`Failed to check existing profile: ${fetchError.message}`);
  }

  const profileData = {
    user_id: userId,
    name: draft.name,
    headline: draft.headline,
    bio: draft.bio,
    country: draft.country,
    city: draft.city,
    skills: draft.skills,
    experience: draft.experience,
    availability: draft.availability,
    languages: draft.languages,
    years_experience: draft.answers.years_experience || null,
    team_experience: draft.answers.team_experience || null,
    problem_solving_style: draft.answers.problem_solving_style || null,
    portfolio_url: draft.portfolio_url,
    github_url: draft.github_url,
    linkedin_url: draft.linkedin_url,
    other_url: draft.other_url,
    updated_at: new Date().toISOString(),
  };

  let result;
  if (existing) {
    result = await supabase
      .from("developer_profiles")
      .update(profileData)
      .eq("user_id", userId);
  } else {
    result = await supabase
      .from("developer_profiles")
      .insert(profileData);
  }

  if (result.error) {
    throw new Error(`Failed to save profile: ${result.error.message}`);
  }

  return result.data;
}

export async function fetchProfile(userId: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("developer_profiles")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (error) {
    if (error.code === "PGRST116") return null;
    throw new Error(`Failed to fetch profile: ${error.message}`);
  }

  return data;
}

export async function saveProjectToServer(
  project: {
    title: string;
    description: string;
    stack: string;
    liveUrl: string;
    sourceUrl: string;
    photoUrl: string;
  },
  userId: string
) {
  const supabase = await createClient();

  const { data, error } = await supabase.from("projects").insert({
    user_id: userId,
    title: project.title,
    description: project.description,
    stack: project.stack,
    live_url: project.liveUrl || null,
    source_url: project.sourceUrl || null,
    photo_url: project.photoUrl || null,
  });

  if (error) {
    throw new Error(`Failed to save project: ${error.message}`);
  }

  return data;
}

export async function getDeveloperMatch(developerId: string, clientSkills: string[]) {
  const supabase = await createClient();

  const { data: devProfile, error } = await supabase
    .from("developer_profiles")
    .select("*")
    .eq("user_id", developerId)
    .single();

  if (error) return null;

  const devSkills = devProfile.skills
    ? devProfile.skills.split(",").map((s: string) => s.trim().toLowerCase())
    : [];

  const clientSkillsLower = clientSkills.map((s) => s.trim().toLowerCase());

  const matchingSkills = devSkills.filter((s: string) =>
    clientSkillsLower.includes(s)
  );

  const score = clientSkillsLower.length
    ? (matchingSkills.length / clientSkillsLower.length) * 100
    : 0;

  return {
    developer: devProfile,
    score: Math.min(100, Math.round(score)),
    matchingSkills,
  };
}