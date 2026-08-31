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

    const { reminder_id } = await req.json();
    if (!reminder_id) {
      return new Response(JSON.stringify({ error: "reminder_id is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Fetch reminder details
    const { data: reminder, error: fetchErr } = await supabaseClient
      .from("reminders")
      .select("*, workspaces(name), sticky_notes(title)")
      .eq("id", reminder_id)
      .single();

    if (fetchErr || !reminder) {
      return new Response(JSON.stringify({ error: "Reminder not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 2. Advance reminder schedule or dismiss based on interval
    if (reminder.interval_minutes && reminder.interval_minutes > 0) {
      const nextTrigger = new Date(
        Date.now() + reminder.interval_minutes * 60 * 1000
      ).toISOString();

      await supabaseClient
        .from("reminders")
        .update({ next_trigger_at: nextTrigger })
        .eq("id", reminder_id);
    } else {
      await supabaseClient
        .from("reminders")
        .update({ status: "dismissed" })
        .eq("id", reminder_id);
    }

    return new Response(
      JSON.stringify({
        success: true,
        fired_reminder: reminder_id,
        message: reminder.message,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
