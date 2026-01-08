// deno-lint-ignore-file
// @ts-nocheck
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: any, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  try {
    if (req.method === "OPTIONS") {
      return new Response("ok", { status: 200, headers: corsHeaders });
    }
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

    const authHeader = req.headers.get("authorization");
    if (!authHeader) return json({ error: "Missing Authorization header" }, 401);

    const { client_id, return_to } = await req.json();
    if (!client_id) return json({ error: "client_id is required" }, 400);

    const META_APP_ID = Deno.env.get("META_APP_ID");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!META_APP_ID) return json({ error: "Missing META_APP_ID" }, 500);
    if (!SUPABASE_URL) return json({ error: "Missing SUPABASE_URL" }, 500);
    if (!SUPABASE_SERVICE_ROLE_KEY) return json({ error: "Missing SUPABASE_SERVICE_ROLE_KEY" }, 500);

    const state = crypto.randomUUID();

    // ✅ salvar state + user_id + return_to no banco
    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // pega user_id do JWT
    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (userErr || !userData?.user) return json({ error: "Invalid user token" }, 401);

    const user_id = userData.user.id;

    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 min
    const safeReturnTo = return_to || "http://localhost:5173/clients";

    const { error: insErr } = await supabaseAdmin
      .from("instagram_oauth_states")
      .insert({
        state,
        user_id,
        client_id,
        return_to: safeReturnTo,
        expires_at: expiresAt,
      });

    if (insErr) {
      console.error("insert state failed:", insErr);
      return json({ error: "Failed to save state: " + insErr.message }, 500);
    }
    

    const callback =
      "https://caxbnjumtfjjpqucelgz.supabase.co/functions/v1/instagram-auth-callback";

    const authUrl =
      `https://www.facebook.com/v19.0/dialog/oauth` +
      `?client_id=${META_APP_ID}` +
      `&redirect_uri=${encodeURIComponent(callback)}` +
      `&scope=instagram_basic,instagram_manage_insights,pages_show_list,pages_read_engagement,business_management,instagram_content_publish` +
      `&response_type=code` +
      `&state=${state}` +
      `&auth_type=rerequest`; // Isso obriga a Meta a re-checar suas permissões

    console.log("AUTH URL FINAL:", authUrl);

    return json({ auth_url: authUrl }, 200);
  } catch (e) {
    console.error("instagram-auth-start error:", e);
    return json({ error: String(e?.message || e) }, 500);
  }
});
