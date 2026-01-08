// deno-lint-ignore-file
// @ts-nocheck
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(status: number, body: any) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "content-type": "application/json" },
  });
}
if (!SUPABASE_URL) throw new Error("Missing SUPABASE_URL secret");
if (!SUPABASE_SERVICE_ROLE_KEY) throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY secret");

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    // ✅ 204 não pode ter body
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json(405, { ok: false, error: "Method not allowed" });
  }

  try {
    const body = await req.json().catch(() => ({}));
    console.log("[scan-niche-trends] start", { body, graph: GRAPH_VERSION });

    type TrendSource = "top_media" | "recent_media";
type Granularity = "day" | "month";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GRAPH_VERSION = Deno.env.get("META_GRAPH_VERSION") ?? "v21.0"; // ajuste se quiser

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

function todayBRISO(timeZone = "America/Sao_Paulo") {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const get = (t: string) => parts.find((p) => p.type === t)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`; // YYYY-MM-DD
}

function monthStartISO(isoDay: string) {
  const d = new Date(isoDay + "T00:00:00.000Z");
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth();
  const mm = String(m + 1).padStart(2, "0");
  return `${y}-${mm}-01`;
}

function upper(v: string | null | undefined) {
  return (v ?? "").toUpperCase();
}

function scoreOf(likeCount?: number, commentsCount?: number) {
  const likes = Number(likeCount ?? 0);
  const comments = Number(commentsCount ?? 0);
  return likes + 2 * comments;
}

async function graphGET(path: string, params: Record<string, string>) {
  const url = new URL(`https://graph.facebook.com/${GRAPH_VERSION}/${path}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString());
  const json = await res.json();
  if (!res.ok) {
    throw new Error(`Graph error ${res.status}: ${JSON.stringify(json)}`);
  }
  return json;
}

async function tryGraphMediaEdge(
  edgePath: string,
  params: Record<string, string>,
  fieldsPrimary: string,
  fieldsFallback: string
) {
  try {
    return await graphGET(edgePath, { ...params, fields: fieldsPrimary });
  } catch (e) {
    // fallback para quando algum campo não existe na sua versão/conta
    return await graphGET(edgePath, { ...params, fields: fieldsFallback });
  }
}

serve(async (req) => {
  try {
    // body opcional:
    // { owner_id?: uuid, category?: string, hashtag_limit?: number, per_hashtag_limit?: number, sources?: ["top_media","recent_media"] }
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const onlyOwner: string | null = body?.owner_id ?? null;
    const onlyCategory: string | null = body?.category ?? null;

    const hashtagLimit = Number(body?.hashtag_limit ?? 4);      // <= 4 pra ficar leve
    const perHashtagLimit = Number(body?.per_hashtag_limit ?? 25);
    const sources: TrendSource[] = (body?.sources?.length ? body.sources : ["top_media", "recent_media"]);

    const collectedAt = todayBRISO("America/Sao_Paulo");
    const monthBucket = monthStartISO(collectedAt);

    // 1) owners
    let ownersQ = supabase
      .from("trend_hashtag_candidates")
      .select("owner_id")
      .eq("is_active", true);

    if (onlyOwner) ownersQ = ownersQ.eq("owner_id", onlyOwner);

    const { data: ownersRows, error: ownersErr } = await ownersQ;
    if (ownersErr) throw ownersErr;

    const owners = Array.from(new Set((ownersRows ?? []).map((r: any) => String(r.owner_id))));

    const results: any[] = [];

    for (const owner_id of owners) {
      // 2) pega uma connection (token + ig_user_id) desse owner
      // (como você tem 3 client_id com mesmo ig_user_id, pegamos a mais recente)
      const { data: conn, error: connErr } = await supabase
        .from("instagram_connections")
        .select("ig_user_id, access_token, updated_at")
        .eq("user_id", owner_id)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (connErr) throw connErr;
      if (!conn?.ig_user_id || !conn?.access_token) continue;

      const igUserId = String(conn.ig_user_id);
      const token = String(conn.access_token);

      // 3) categorias para esse owner
      let catQ = supabase
        .from("trend_hashtag_candidates")
        .select("category")
        .eq("owner_id", owner_id)
        .eq("is_active", true);

      if (onlyCategory) catQ = catQ.eq("category", onlyCategory);

      const { data: catRows, error: catErr } = await catQ;
      if (catErr) throw catErr;

      const categories = Array.from(new Set((catRows ?? []).map((r: any) => String(r.category))));

      for (const category of categories) {
        // 4) pega top hashtags candidates
        const { data: candidates, error: candErr } = await supabase
          .from("trend_hashtag_candidates")
          .select("hashtag, weight")
          .eq("owner_id", owner_id)
          .eq("category", category)
          .eq("is_active", true)
          .order("weight", { ascending: false })
          .order("created_at", { ascending: true })
          .limit(hashtagLimit);

        if (candErr) throw candErr;

        for (const c of candidates ?? []) {
          const hashtag = String((c as any).hashtag);

          // 5) ig_hashtag_search
          const search = await graphGET("ig_hashtag_search", {
            user_id: igUserId,
            q: hashtag,
            access_token: token,
          });

          const hashtagId = search?.data?.[0]?.id ? String(search.data[0].id) : null;
          if (!hashtagId) continue;

          // 6) top_media / recent_media
          for (const source of sources) {
            const edgePath = `${hashtagId}/${source}`;
            // campos que normalmente funcionam:
            const fieldsFallback =
              "id,caption,permalink,media_type,media_product_type,timestamp,like_count,comments_count";
            // tenta incluir campos de áudio se existirem:
            const fieldsPrimary =
              fieldsFallback + ",audio_name,audio_id,music";

            const mediaResp = await tryGraphMediaEdge(
              edgePath,
              { user_id: igUserId, limit: String(perHashtagLimit), access_token: token },
              fieldsPrimary,
              fieldsFallback
            );

            const items = (mediaResp?.data ?? []) as any[];

            // 7) salva samples
            const rows = items.map((m) => {
              const audioName =
                (m.audio_name ?? m.music?.name ?? null) as string | null;

              return {
                owner_id,
                category,
                hashtag,
                source,               // enum trend_source
                collected_at: collectedAt,
                media_id: String(m.id),
                caption: m.caption ?? null,
                permalink: m.permalink ?? null,
                media_type: m.media_type ?? null,
                media_product_type: m.media_product_type ?? null,
                media_timestamp: m.timestamp ?? null,
                like_count: m.like_count ?? null,
                comments_count: m.comments_count ?? null,
                audio_name: audioName,
              };
            });

            if (rows.length) {
              const { error: upErr } = await supabase
                .from("trend_public_media_samples")
                .upsert(rows, {
                  onConflict: "owner_id,category,hashtag,source,collected_at,media_id",
                  ignoreDuplicates: false,
                });

              if (upErr) throw upErr;
            }

            results.push({ owner_id, category, hashtag, source, items: rows.length });
          }
        }

        // 8) rollups day + month (scope=niche)
        // pega tudo do dia pra essa categoria
        const { data: daySamples, error: sErr } = await supabase
          .from("trend_public_media_samples")
          .select("hashtag, media_type, media_product_type, like_count, comments_count, audio_name, media_id")
          .eq("owner_id", owner_id)
          .eq("category", category)
          .eq("collected_at", collectedAt);

        if (sErr) throw sErr;

        const samples = (daySamples ?? []) as any[];

        // hashtag rollup: day
        const hDay = new Map<string, { posts: Set<string>; score: number }>();
        // hashtag rollup: month
        const hMonth = new Map<string, { posts: Set<string>; score: number }>();

        // audio rollup: day
        const aDay = new Map<string, { uses: number; score: number }>();
        // audio rollup: month
        const aMonth = new Map<string, { uses: number; score: number }>();

        for (const s of samples) {
          const format = upper(s.media_product_type) || upper(s.media_type) || "UNKNOWN";
          const tagKey = `${format}::${String(s.hashtag)}`;
          const sc = scoreOf(s.like_count, s.comments_count);
          const mediaId = String(s.media_id);

          if (!hDay.has(tagKey)) hDay.set(tagKey, { posts: new Set(), score: 0 });
          hDay.get(tagKey)!.posts.add(mediaId);
          hDay.get(tagKey)!.score += sc;

          if (!hMonth.has(tagKey)) hMonth.set(tagKey, { posts: new Set(), score: 0 });
          hMonth.get(tagKey)!.posts.add(mediaId);
          hMonth.get(tagKey)!.score += sc;

          const audio = (s.audio_name ?? "").trim();
          if (audio) {
            if (!aDay.has(audio)) aDay.set(audio, { uses: 0, score: 0 });
            aDay.get(audio)!.uses += 1;
            aDay.get(audio)!.score += sc;

            if (!aMonth.has(audio)) aMonth.set(audio, { uses: 0, score: 0 });
            aMonth.get(audio)!.uses += 1;
            aMonth.get(audio)!.score += sc;
          }
        }

        const hashtagRollups = [
          ...Array.from(hDay.entries()).map(([k, v]) => {
            const [format, hashtag] = k.split("::");
            return {
              owner_id,
              scope: "niche",
              granularity: "day",
              bucket_date: collectedAt,
              client_id: null,
              category,
              format,
              hashtag,
              posts_count: v.posts.size,
              score: v.score,
              updated_at: new Date().toISOString(),
            };
          }),
          ...Array.from(hMonth.entries()).map(([k, v]) => {
            const [format, hashtag] = k.split("::");
            return {
              owner_id,
              scope: "niche",
              granularity: "month",
              bucket_date: monthBucket,
              client_id: null,
              category,
              format,
              hashtag,
              posts_count: v.posts.size,
              score: v.score,
              updated_at: new Date().toISOString(),
            };
          }),
        ];

        if (hashtagRollups.length) {
          const { error: rErr } = await supabase
            .from("trend_hashtag_rollups")
            .upsert(hashtagRollups, {
              onConflict: "owner_id,scope,granularity,bucket_date,client_id,category,format,hashtag",
            });
          if (rErr) throw rErr;
        }

        const audioRollups = [
          ...Array.from(aDay.entries()).map(([audio_name, v]) => ({
            owner_id,
            scope: "niche",
            granularity: "day",
            bucket_date: collectedAt,
            client_id: null,
            category,
            audio_name,
            uses_count: v.uses,
            score: v.score,
            updated_at: new Date().toISOString(),
          })),
          ...Array.from(aMonth.entries()).map(([audio_name, v]) => ({
            owner_id,
            scope: "niche",
            granularity: "month",
            bucket_date: monthBucket,
            client_id: null,
            category,
            audio_name,
            uses_count: v.uses,
            score: v.score,
            updated_at: new Date().toISOString(),
          })),
        ];

        if (audioRollups.length) {
          const { error: aErr } = await supabase
            .from("trend_audio_rollups")
            .upsert(audioRollups, {
              onConflict: "owner_id,scope,granularity,bucket_date,client_id,category,audio_name",
            });
          if (aErr) throw aErr;
        }
      }
    }

    return new Response(JSON.stringify({ ok: true, collected_at: todayBRISO(), results }), {
      headers: { "content-type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String(e) }), {
      status: 500,
      headers: { "content-type": "application/json" },
    });
  }
});


    return json(200, { ok: true });
  } catch (e: any) {
    console.error("[scan-niche-trends] ERROR", e?.message ?? e, e?.stack);
    return json(500, { ok: false, error: e?.message ?? String(e) });
  }
});



