import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

serve(async (req) => {
  const { matchId } = await req.json();

  if (!matchId) {
    return new Response(JSON.stringify({ error: "matchId required" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Get the match and the client need
  const { data: match, error: matchError } = await supabase
    .from("matches")
    .select(`*, client_needs!inner(*)`)
    .eq("id", matchId)
    .single();

  if (matchError) {
    return new Response(JSON.stringify({ error: matchError.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Get client skills
  const clientSkills = match.client_needs.skills
    ? match.client_needs.skills.split(",").map((s: string) => s.trim().toLowerCase())
    : [];

  // Get all developers with their skills
  const { data: developers, error: devError } = await supabase
    .from("developer_profiles")
    .select("user_id, skills")
    .not("skills", "is", null);

  if (devError) {
    return new Response(JSON.stringify({ error: devError.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  // Calculate match scores
  const matches = developers
    .map((dev) => {
      const devSkills = dev.skills
        ? dev.skills.split(",").map((s: string) => s.trim().toLowerCase())
        : [];

      // Calculate intersection score
      const matchingSkills = clientSkills.filter((skill: string) =>
        devSkills.includes(skill)
      );
      const skillScore = (matchingSkills.length / clientSkills.length) * 100 || 0;

      return {
        user_id: dev.user_id,
        score: Math.min(100, Math.round(skillScore)),
      };
    })
    .sort((a, b) => b.score - a.score);

  // Store the matches
  await supabase.from("matches").insert(
    matches.map((m) => ({
      client_user_id: match.client_user_id,
      developer_user_id: m.user_id,
      project_need_id: match.project_need_id,
      score: m.score,
    }))
  );

  return new Response(JSON.stringify({ matches }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
});