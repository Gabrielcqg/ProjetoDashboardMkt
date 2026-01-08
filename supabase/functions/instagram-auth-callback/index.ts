// deno-lint-ignore-file
// @ts-nocheck
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

function redirect(url: string) {
  return new Response(null, { status: 302, headers: { Location: url } });
}

serve(async (req) => {
  try {
    const url = new URL(req.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    const error = url.searchParams.get("error");

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const META_APP_ID = Deno.env.get("META_APP_ID");
    const META_CLIENT_SECRET = Deno.env.get("META_CLIENT_SECRET");

    const FALLBACK_RETURN =
      Deno.env.get("FRONTEND_REDIRECT_URL") || "http://localhost:8080/clients";

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return redirect(`${FALLBACK_RETURN}?ig_error=1&reason=missing_supabase_env`);
    }
    if (!META_APP_ID || !META_CLIENT_SECRET) {
      return redirect(`${FALLBACK_RETURN}?ig_error=1&reason=missing_meta_env`);
    }

    if (error || !code || !state) {
      return redirect(`${FALLBACK_RETURN}?ig_error=1&reason=oauth_denied`);
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // 1) Buscar o state no banco
    const { data: st, error: stErr } = await supabaseAdmin
      .from("instagram_oauth_states")
      .select("state,user_id,client_id,return_to,expires_at")
      .eq("state", state)
      .maybeSingle();

    if (stErr || !st) {
      return redirect(`${FALLBACK_RETURN}?ig_error=1&reason=state_not_found`);
    }

    const returnTo = st.return_to || FALLBACK_RETURN;

    const expiresAtMs = new Date(st.expires_at).getTime();
    if (Date.now() > expiresAtMs) {
      // limpa state expirado
      await supabaseAdmin.from("instagram_oauth_states").delete().eq("state", state);
      return redirect(`${returnTo}?ig_error=1&reason=state_expired`);
    }

    // 2) Trocar code -> access_token (Meta OAuth)
    const redirectUri =
      "https://caxbnjumtfjjpqucelgz.supabase.co/functions/v1/instagram-auth-callback";

    const tokenUrl =
      `https://graph.facebook.com/v19.0/oauth/access_token` +
      `?client_id=${encodeURIComponent(META_APP_ID)}` +
      `&redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&client_secret=${encodeURIComponent(META_CLIENT_SECRET)}` +
      `&code=${encodeURIComponent(code)}`;

    const tokenRes = await fetch(tokenUrl);
    const tokenJson = await tokenRes.json();

    if (!tokenRes.ok || !tokenJson.access_token) {
      console.error("token exchange failed:", tokenJson);
      await supabaseAdmin.from("instagram_oauth_states").delete().eq("state", state);
      return redirect(`${returnTo}?ig_error=1&reason=token_exchange_failed`);
    }

    const accessToken = tokenJson.access_token;
    const tokenExpiresIn = tokenJson.expires_in; // segundos (às vezes vem)

    // 3) Verificação REAL: pegar Instagram accounts disponíveis
    // (Isso prova que o token funciona e tem permissões)
    const meRes = await fetch(
      `https://graph.facebook.com/v19.0/me?fields=id,name&access_token=${encodeURIComponent(
        accessToken
      )}`
    );
    const meJson = await meRes.json();
    if (!meRes.ok) {
      console.error("me failed:", meJson);
      await supabaseAdmin.from("instagram_oauth_states").delete().eq("state", state);
      return redirect(`${returnTo}?ig_error=1&reason=me_failed`);
    }

    // Pega páginas do user e acha uma com instagram_business_account
    const pagesRes = await fetch(
      `https://graph.facebook.com/v19.0/me/accounts?fields=id,name,instagram_business_account&access_token=${encodeURIComponent(
        accessToken
      )}`
    );
    const pagesJson = await pagesRes.json();

// ... dentro do seu callback, substitua o bloco do igAccount por este:

    console.log("DEBUG - Dados das Páginas Recebidos:", JSON.stringify(pagesJson, null, 2));

    const igAccount = pagesJson?.data?.find((p: any) => {
      console.log(`Página analisada: ${p.name} (ID: ${p.id}) - IG Business ID: ${p.instagram_business_account?.id || 'NÃO ENCONTRADO'}`);
      return p?.instagram_business_account?.id;
    })?.instagram_business_account;

    if (!igAccount?.id) {
      // Isso vai imprimir no log do Supabase exatamente o que o Facebook retornou
      console.error("ERRO CRÍTICO - Estrutura completa do pagesJson:", JSON.stringify(pagesJson));
      
      // Adicione este log para ver se o token tem os escopos que você configurou
      const debugTokenRes = await fetch(`https://graph.facebook.com/debug_token?input_token=${accessToken}&access_token=${META_APP_ID}|${META_CLIENT_SECRET}`);
      const debugTokenJson = await debugTokenRes.json();
      console.log("DEBUG - Permissões Reais do Token:", JSON.stringify(debugTokenJson));

      await supabaseAdmin.from("instagram_oauth_states").delete().eq("state", state);
      return redirect(`${returnTo}?ig_error=1&reason=no_ig_business_account`);
    }

    const ig_user_id = String(igAccount.id);

    // 4) Salvar no banco (conexão por CLIENTE)
    const tokenExpiresAt =
      typeof tokenExpiresIn === "number"
        ? new Date(Date.now() + tokenExpiresIn * 1000).toISOString()
        : null;

    const { error: upErr } = await supabaseAdmin
      .from("instagram_connections")
      .upsert(
        {
          user_id: st.user_id,
          client_id: st.client_id,
          ig_user_id,
          access_token: accessToken,
          token_expires_at: tokenExpiresAt,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,client_id" }
      );

    if (upErr) {
      console.error("save connection failed:", upErr);
      await supabaseAdmin.from("instagram_oauth_states").delete().eq("state", state);
      return redirect(`${returnTo}?ig_error=1&reason=save_failed`);
    }

    // limpa state
    await supabaseAdmin.from("instagram_oauth_states").delete().eq("state", state);

    // ✅ sucesso
    return redirect(`${returnTo}?ig_success=1&client_id=${encodeURIComponent(st.client_id)}`);
  } catch (e) {
    console.error("instagram-auth-callback error:", e);
    return redirect(`http://localhost:8080/clients?ig_error=1&reason=callback_exception`);
  }
});

