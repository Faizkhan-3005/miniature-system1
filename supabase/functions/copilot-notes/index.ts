import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const url = new URL(req.url);
    const workspaceId = url.searchParams.get("workspace_id");

    // Critical security check: when using service role key with Copilot,
    // explicit workspace scoping must be enforced in code.
    if (!workspaceId) {
      return new Response(
        JSON.stringify({ error: "workspace_id query parameter is required for Copilot queries" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (req.method === "GET") {
      const { data: notes, error } = await supabaseClient
        .from("sticky_notes")
        .select("id, title, content, color, is_pinned, updated_at")
        .eq("workspace_id", workspaceId)
        .order("updated_at", { ascending: false });

      if (error) throw error;
      return new Response(JSON.stringify({ notes }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (req.method === "POST") {
      const body = await req.json();
      const { title, content, color } = body;

      const { data: note, error } = await supabaseClient
        .from("sticky_notes")
        .insert({
          workspace_id: workspaceId,
          title: title || "Note from Copilot",
          content: content || "",
          color: color || "yellow",
        })
        .select()
        .single();

      if (error) throw error;
      return new Response(JSON.stringify({ success: true, note }), {
        status: 201,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
