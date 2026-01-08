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

function toDayISO(d = new Date()) {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

function classifyContentType(media: any) {
  const mt = String(media.media_type || "").toUpperCase();
  const mpt = String(media.media_product_type || "").toUpperCase();

  if (mpt === "REELS") return "REELS";
  if (mt === "CAROUSEL_ALBUM") return "CAROUSEL";
  if (mt === "VIDEO") return "FEED_VIDEO";
  return "FEED_IMAGE";
}

async function fetchAllMediaPages(igUserId: string, accessToken: string, sinceISO: string) {
  const results: any[] = [];
  let nextUrl =
    `https://graph.facebook.com/v19.0/${encodeURIComponent(igUserId)}/media` +
    `?fields=id,media_type,media_product_type,permalink,timestamp,caption,like_count,comments_count` +
    `&limit=50` +
    `&access_token=${encodeURIComponent(accessToken)}`;

  while (nextUrl) {
    const res = await fetch(nextUrl);
    const j = await res.json();

    if (!res.ok) throw new Error(`media list error: ${JSON.stringify(j)}`);

    const pageItems = (j.data || []).filter((m: any) => {
      const ts = m.timestamp ? new Date(m.timestamp) : null;
      return ts && ts.toISOString() >= sinceISO;
    });

    results.push(...pageItems);

    // Se já chegamos em posts mais antigos que sinceISO, dá pra parar cedo
    const hasOlder = (j.data || []).some((m: any) => {
      const ts = m.timestamp ? new Date(m.timestamp) : null;
      return ts && ts.toISOString() < sinceISO;
    });

    if (hasOlder) break;

    nextUrl = j?.paging?.next || null;
  }

  return results;
}

async function fetchInsightsWithFallback(mediaId: string, accessToken: string, contentType: string) {
  const tryFetch = async (metrics: string[]) => {
    const url =
      `https://graph.facebook.com/v19.0/${encodeURIComponent(mediaId)}/insights` +
      `?metric=${encodeURIComponent(metrics.join(","))}` +
      `&access_token=${encodeURIComponent(accessToken)}`;

    const res = await fetch(url);
    const j = await res.json();
    if (!res.ok) return { ok: false, json: j, metrics };
    return { ok: true, json: j, metrics };
  };

  // Tentativas por tipo (ordem do mais completo para o mais garantido)
  const attemptsByType: Record<string, string[][]> = {
    REELS: [
      ["reach", "saved", "shares", "video_views"],
      ["reach", "saved", "video_views"],
      ["reach", "saved"],
      ["reach"],
    ],
    FEED_VIDEO: [
      ["reach", "saved", "shares", "video_views"],
      ["reach", "saved", "video_views"],
      ["reach", "saved"],
      ["reach"],
    ],
    FEED_IMAGE: [
      ["reach", "saved", "shares"],
      ["reach", "saved"],
      ["reach"],
    ],
    CAROUSEL: [
      ["reach", "saved", "shares"],
      ["reach", "saved"],
      ["reach"],
    ],
  };

  const attempts = attemptsByType[contentType] ?? [["reach", "saved"], ["reach"]];

  let lastErr: any = null;

  for (const metrics of attempts) {
    const r = await tryFetch(metrics);
    if (r.ok) return r.json;

    // log bom pra você descobrir o que a Meta está recusando
    console.log("insights attempt failed", {
      mediaId,
      contentType,
      metrics,
      error: r.json?.error?.message ?? r.json,
    });

    lastErr = r.json;
  }

  throw new Error(`insights error (${contentType}): ${JSON.stringify(lastErr)}`);
}


function insightsArrayToMap(insightsJson: any) {
  const out: Record<string, number> = {};
  const arr = insightsJson?.data || [];

  for (const item of arr) {
    const name = item?.name;
    const values = item?.values;

    let val: any = null;
    if (Array.isArray(values) && values.length > 0) val = values[0]?.value;
    else if (typeof item?.value !== "undefined") val = item.value;

    // Se vier objeto, tenta converter para número se fizer sentido; senão 0
    if (typeof val === "object" && val !== null) val = 0;

    if (name) out[name] = Number(val ?? 0);
  }

  return out;
}


serve(async (req) => {
  try {
    if (req.method === "OPTIONS") return new Response("ok", { status: 200, headers: corsHeaders });
    if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return json({ error: "Missing SUPABASE envs" }, 500);
    }

    const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const body = await req.json().catch(() => ({}));
    // Para começar rápido: últimos 90 dias. Depois vocês mudam para 2025-01-01.
    const days = typeof body?.days === "number" ? body.days : 90;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

    // 1) pega todas as conexões
    const { data: conns, error: connErr } = await supabaseAdmin
      .from("instagram_connections")
      .select("user_id, client_id, ig_user_id, access_token")
      .not("ig_user_id", "is", null)
      .not("access_token", "is", null);

    if (connErr) return json({ error: connErr.message }, 500);

    const today = toDayISO();
    let totalClients = 0;
    let totalMedia = 0;
    let totalSnapshots = 0;

    for (const c of conns ?? []) {
      totalClients++;

      const igUserId = String(c.ig_user_id);
      const token = String(c.access_token);

      // 2) listar posts recentes
      const media = await fetchAllMediaPages(igUserId, token, since);

      // 3) upsert metadata em batch
      const mediaRows = media.map((m: any) => ({
        user_id: c.user_id,
        client_id: c.client_id,
        ig_user_id: igUserId,
        media_id: String(m.id),
        media_type: m.media_type ?? null,
        media_product_type: m.media_product_type ?? null,
        content_type: classifyContentType(m),
        permalink: m.permalink ?? null,
        caption: m.caption ?? null,
        posted_at: m.timestamp ? new Date(m.timestamp).toISOString() : null,
        updated_at: new Date().toISOString(),
      }));

      if (mediaRows.length > 0) {
        const { error: upMediaErr } = await supabaseAdmin
          .from("instagram_media")
          .upsert(mediaRows, { onConflict: "user_id,client_id,media_id" });

        if (upMediaErr) {
          console.error("upsert media error:", upMediaErr);
          // não aborta tudo, segue para próximo client
          continue;
        }
      }

      totalMedia += mediaRows.length;

      // 4) insights + snapshot diário
      for (const m of media) {
        const mediaId = String(m.id);
        const contentType = classifyContentType(m);

        let insightsJson: any = null;
        try {
          insightsJson = await fetchInsightsWithFallback(mediaId, token, contentType);
        } catch (e) {
          console.error("insights failed", { client_id: c.client_id, mediaId, e: String(e) });
          continue;
        }

        const map = insightsArrayToMap(insightsJson);

        const snapshot = {
        user_id: c.user_id,
        client_id: c.client_id,
        media_id: mediaId,
        day: today,

        impressions: map.impressions ?? null, // pode continuar, mas pode vir null sempre (ok)
        reach: map.reach ?? null,
        engagement: map.engagement ?? null,   // a gente vai parar de depender disso no dashboard
        saved: map.saved ?? null,

        views: map.views ? map.views : null,
        video_views: map.video_views ? map.video_views : null,
        shares: map.shares ? map.shares : null,

        likes: typeof m.like_count === "number" ? m.like_count : Number(m.like_count ?? 0),
        comments: typeof m.comments_count === "number" ? m.comments_count : Number(m.comments_count ?? 0),

        raw: insightsJson,
        };


        const { error: upSnapErr } = await supabaseAdmin
          .from("instagram_media_daily")
          .upsert(snapshot, { onConflict: "user_id,client_id,media_id,day" });

        if (upSnapErr) {
          console.error("upsert snapshot error:", upSnapErr);
          continue;
        }

        totalSnapshots++;
      }
    }

    return json({
      ok: true,
      since,
      today,
      totalClients,
      totalMedia,
      totalSnapshots,
    });
  } catch (e) {
    console.error("instagram-sync-all error:", e);
    return json({ error: String(e?.message || e) }, 500);
  }
});
