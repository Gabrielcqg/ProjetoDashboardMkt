import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface DashboardMetrics {
  totalReach: number;
  engagementRate: number; // %
  postsPublished: number;
  activeCampaigns: number;
  savedPosts: number;
}

export interface DashboardChanges {
  totalReachPct: number | null;
  engagementRatePct: number | null;
  postsPublishedPct: number | null;
  savedPostsPct: number | null;
}

export interface ChartDataPoint {
  date: string; // ISO (YYYY-MM-DD)
  reach_actual: number | null;
  reach_forecast: number | null;
  engagement_rate_actual: number | null;
  engagement_rate_forecast: number | null;
  posts_count_actual: number | null;
  posts_count_forecast: number | null;
  saved_posts_actual: number | null;
  saved_posts_forecast: number | null;
}

export type FormatEngagementRow = {
  label: string;          // "Reels", "Carrossel", ...
  mediaType: string;      // REEL / IMAGE / CAROUSEL_ALBUM / VIDEO
  engagementRate: number; // %
  reach: number;
  interactions: number;
};


export type PeriodMode = "daily" | "monthly" | "total";

// =====================
// ✅ CONFIGS
// =====================
const TOTAL_START_ISO = "2024-01-01";
const MONTHS_WINDOW = 6; // ✅ mostrar 6 meses no gráfico
const DAILY_LOOKBACK = 7; // previsão no diário
const MONTHLY_LOOKBACK = 6; // previsão mensal/total

// =====================
// ✅ HELPERS
// =====================
const toISODate = (d: Date) => d.toISOString().slice(0, 10);

const todayISOInTZ = (timeZone = "America/Sao_Paulo") => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type: string) => parts.find((p) => p.type === type)?.value;
  return `${get("year")}-${get("month")}-${get("day")}`; // YYYY-MM-DD
};

const num = (v: any) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};


const pctChange = (current: number, previous: number) => {
  if (previous === 0) return current === 0 ? 0 : null;
  return Number((((current - previous) / previous) * 100).toFixed(1));
};

// Brasil -03 (fixo) pra cortar “dia local”
const dayStartUtcBR = (isoDay: string) => new Date(`${isoDay}T00:00:00-03:00`).toISOString();
const dayEndUtcBR = (isoDay: string) => new Date(`${isoDay}T23:59:59.999-03:00`).toISOString();

const addDaysISO = (iso: string, delta: number) => {
  const d = new Date(iso + "T00:00:00.000Z");
  d.setUTCDate(d.getUTCDate() + delta);
  return toISODate(d);
};

const monthStartISO = (refDayISO: string) => {
  const d = new Date(refDayISO + "T00:00:00.000Z");
  return toISODate(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)));
};

const nextMonthStartISO = (refDayISO: string) => {
  const d = new Date(refDayISO + "T00:00:00.000Z");
  return toISODate(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)));
};

const prevMonthStartISO = (refDayISO: string) => {
  const d = new Date(refDayISO + "T00:00:00.000Z");
  return toISODate(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)));
};

// bucket por posted_at (daily = dia, monthly/total = mês)
function bucketISOFromPostedAt(postedAtISO: string, mode: PeriodMode) {
  const local = new Date(postedAtISO);
  const br = new Date(local.getTime() - 3 * 60 * 60 * 1000);

  const y = br.getUTCFullYear();
  const m = br.getUTCMonth();
  const d = br.getUTCDate();

  if (mode === "daily") return toISODate(new Date(Date.UTC(y, m, d)));
  return toISODate(new Date(Date.UTC(y, m, 1)));
}

function buildDomain(mode: PeriodMode, refDayISO: string) {
  if (mode === "daily") {
    // dias do mês atual (1..hoje)
    const start = monthStartISO(refDayISO);
    const end = refDayISO;
    const out: string[] = [];
    let cur = start;
    while (cur <= end) {
      out.push(cur);
      cur = addDaysISO(cur, 1);
    }
    return out;
  }

  if (mode === "monthly") {
    // ✅ últimos 6 meses contando o mês atual
    const out: string[] = [];
    const ref = new Date(refDayISO + "T00:00:00.000Z");
    const y = ref.getUTCFullYear();
    const m = ref.getUTCMonth();
    for (let i = MONTHS_WINDOW - 1; i >= 0; i--) {
      out.push(toISODate(new Date(Date.UTC(y, m - i, 1))));
    }
    return out;
  }

  // total: domínio mensal completo (do TOTAL_START até mês atual)
  const out: string[] = [];
  const start = new Date(TOTAL_START_ISO + "T00:00:00.000Z");
  const end = new Date(refDayISO + "T00:00:00.000Z");

  let y = start.getUTCFullYear();
  let m = start.getUTCMonth();
  const endY = end.getUTCFullYear();
  const endM = end.getUTCMonth();

  while (y < endY || (y === endY && m <= endM)) {
    out.push(toISODate(new Date(Date.UTC(y, m, 1))));
    m += 1;
    if (m > 11) {
      m = 0;
      y += 1;
    }
  }
  return out;
}

// ========= Forecast helpers =========
const forecastLinearNext = (values: number[], min = 0) => {
  const ys = values.filter((v) => Number.isFinite(v));
  const n = ys.length;
  if (n === 0) return min;
  if (n === 1) return Math.max(min, ys[0]);

  let sumX = 0,
    sumY = 0,
    sumXX = 0,
    sumXY = 0;
  for (let i = 0; i < n; i++) {
    const x = i;
    const y = ys[i];
    sumX += x;
    sumY += y;
    sumXX += x * x;
    sumXY += x * y;
  }
  const denom = n * sumXX - sumX * sumX;
  if (denom === 0) return Math.max(min, ys[n - 1]);

  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  const pred = slope * n + intercept; // próximo ponto
  return Math.max(min, Number(pred.toFixed(1)));
};

const forecastEWMA = (values: number[], alpha = 0.35) => {
  const ys = values.filter((v) => Number.isFinite(v));
  if (ys.length === 0) return 0;
  let s = ys[0];
  for (let i = 1; i < ys.length; i++) s = alpha * ys[i] + (1 - alpha) * s;
  return Number(s.toFixed(1));
};

export const useDashboardData = (selectedClientId: string | null, mode: PeriodMode = "monthly") => {
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    totalReach: 0,
    engagementRate: 0,
    postsPublished: 0,
    activeCampaigns: 0,
    savedPosts: 0,
  });

  const [changes, setChanges] = useState<DashboardChanges>({
    totalReachPct: null,
    engagementRatePct: null,
    postsPublishedPct: null,
    savedPostsPct: null,
  });

  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  const { user } = useAuth();

  const [formatEngagement, setFormatEngagement] = useState<FormatEngagementRow[]>([]);

  const fetchLatestSnapshotDay = async (): Promise<string | null> => {
    let q = supabase
      .from("instagram_media_daily")
      .select("day")
      .order("day", { ascending: false })
      .limit(1);

    if (selectedClientId) q = q.eq("client_id", selectedClientId);
    if (user?.id) q = q.eq("user_id", user.id);

    const { data, error } = await q;
    if (error) throw error;
    return data?.[0]?.day ? String(data[0].day) : null;
  };

  const fetchMediaForRange = async (startISO: string, endISO: string) => {
    const startUTC = dayStartUtcBR(startISO);
    const endUTC = dayEndUtcBR(endISO);

    let q = supabase
      .from("instagram_media")
      .select("media_id, posted_at, media_type, caption, media_product_type, audio_name") // ✅ add
      .gte("posted_at", startUTC)
      .lte("posted_at", endUTC);

    if (selectedClientId) q = q.eq("client_id", selectedClientId);
    if (user?.id) q = q.eq("user_id", user.id);

    const { data, error } = await q;
    if (error) throw error;

    return (data ?? []).map((r: any) => ({
      media_id: String(r.media_id),
      posted_at: String(r.posted_at),
      media_type: String(r.media_type ?? "UNKNOWN"),
    }));
  };


  const fetchSnapshotsForMediaIds = async (snapshotDay: string, mediaIds: string[]) => {
    if (mediaIds.length === 0) return new Map<string, any>();

    let q = supabase
      .from("instagram_media_daily")
      .select("media_id, reach, saved, likes, comments")
      .eq("day", snapshotDay)
      .in("media_id", mediaIds);

    if (selectedClientId) q = q.eq("client_id", selectedClientId);
    if (user?.id) q = q.eq("user_id", user.id);

    const { data, error } = await q;
    if (error) throw error;

    const map = new Map<string, any>();
    for (const r of data ?? []) map.set(String((r as any).media_id), r);
    return map;
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const latestDay = await fetchLatestSnapshotDay();
      const todayBR = todayISOInTZ("America/Sao_Paulo");

      // ✅ UI/labels/domínio usam Brasil
      const snapshotDay = todayBR;

      // ✅ dados (instagram_media_daily.day) usam o último disponível no banco
      const snapshotDayForData = latestDay ?? todayBR;

      // ======= define range por modo (para coletar medias) =======
      let rangeStart = snapshotDay;
      let rangeEnd = snapshotDay;

      if (mode === "daily") {
        rangeStart = monthStartISO(snapshotDay);
        rangeEnd = snapshotDay;
      } else if (mode === "monthly") {
        // últimos 6 meses
        const domain = buildDomain("monthly", snapshotDay);
        rangeStart = domain[0];
        rangeEnd = snapshotDay;
      } else {
        // total: desde o início
        rangeStart = TOTAL_START_ISO;
        rangeEnd = snapshotDay;
      }

      // ======= media no range (por posted_at) =======
      const medias = await fetchMediaForRange(rangeStart, rangeEnd);
      const mediaIds = medias.map((m) => m.media_id);

      // ======= snapshot atual (dia mais recente) =======
      const snapMap = await fetchSnapshotsForMediaIds(snapshotDayForData, mediaIds);


      // ======= agrega por bucket =======
      type Agg = { reach: number; saved: number; likes: number; comments: number; posts: number };
      const agg = new Map<string, Agg>();

      for (const m of medias) {
        const bucket = bucketISOFromPostedAt(m.posted_at, mode);
        const row = snapMap.get(m.media_id);

        const reach = num(row?.reach);
        const saved = num(row?.saved);
        const likes = num(row?.likes);
        const comments = num(row?.comments);

        const cur = agg.get(bucket) ?? { reach: 0, saved: 0, likes: 0, comments: 0, posts: 0 };
        cur.reach += reach;
        cur.saved += saved;
        cur.likes += likes;
        cur.comments += comments;
        cur.posts += 1;
        agg.set(bucket, cur);
      }

      // ======= domain base =======
      const domainForMode = buildDomain(mode, snapshotDay);

      // pontos NÃO cumulativos (daily e monthly) e também base de deltas (para total)
      const basePoints: ChartDataPoint[] = domainForMode.map((bucketISO) => {
        const a = agg.get(bucketISO) ?? { reach: 0, saved: 0, likes: 0, comments: 0, posts: 0 };
        const interactions = a.likes + a.comments + a.saved;
        const er = a.reach > 0 ? Number(((interactions / a.reach) * 100).toFixed(1)) : 0;

        return {
          date: bucketISO,
          reach_actual: a.reach,
          reach_forecast: null,
          engagement_rate_actual: er,
          engagement_rate_forecast: null,
          posts_count_actual: a.posts,
          posts_count_forecast: null,
          saved_posts_actual: a.saved,
          saved_posts_forecast: null,
        };
      });

      // ======= TOTAL: transforma em cumulativo (lifetime) =======
      // Aqui é o que você chamou de "cumulativeFull": a curva acumulada completa.
      let kpiPoints: ChartDataPoint[] = basePoints;
      let chartPointsActual: ChartDataPoint[] = basePoints;

      if (mode === "total") {
        let reachCum = 0;
        let savedCum = 0;
        let postsCum = 0;

        let likesCum = 0;
        let commentsCum = 0;

        const cumulativeFull: ChartDataPoint[] = basePoints.map((p) => {
          const a = agg.get(p.date) ?? { reach: 0, saved: 0, likes: 0, comments: 0, posts: 0 };

          reachCum += a.reach;
          savedCum += a.saved;
          postsCum += a.posts;

          likesCum += a.likes;
          commentsCum += a.comments;

          const interactionsCum = likesCum + commentsCum + savedCum;
          const erCum = reachCum > 0 ? Number(((interactionsCum / reachCum) * 100).toFixed(1)) : 0;

          return {
            date: p.date,
            reach_actual: reachCum,
            reach_forecast: null,
            engagement_rate_actual: erCum,
            engagement_rate_forecast: null,
            posts_count_actual: postsCum,
            posts_count_forecast: null,
            saved_posts_actual: savedCum,
            saved_posts_forecast: null,
          };
        });

        // ✅ KPI do total usa lifetime completo
        kpiPoints = cumulativeFull;

        // ✅ gráfico do total mostra só últimos 6 meses
        chartPointsActual = cumulativeFull.slice(-MONTHS_WINDOW);
      } else if (mode === "monthly") {
        // monthly já veio com 6 meses no domain
        kpiPoints = basePoints;
        chartPointsActual = basePoints;
      } else {
        // daily: mês atual até hoje
        kpiPoints = basePoints;
        chartPointsActual = basePoints;
      }

      // ======================
      // ✅ FORECAST (1 ponto)
      // ======================
      let forecastPoint: ChartDataPoint | null = null;

      if (chartPointsActual.length > 0) {
        if (mode === "daily") {
          const nextDay = addDaysISO(snapshotDay, 1);
          const lookback = DAILY_LOOKBACK;

          const lastReach = chartPointsActual.slice(-lookback).map((p) => num(p.reach_actual));
          const lastER = chartPointsActual.slice(-lookback).map((p) => num(p.engagement_rate_actual));
          const lastPosts = chartPointsActual.slice(-lookback).map((p) => num(p.posts_count_actual));
          const lastSaved = chartPointsActual.slice(-lookback).map((p) => num(p.saved_posts_actual));

          forecastPoint = {
            date: nextDay,
            reach_actual: null,
            reach_forecast: forecastLinearNext(lastReach, 0),
            engagement_rate_actual: null,
            engagement_rate_forecast: forecastEWMA(lastER, 0.35),
            posts_count_actual: null,
            posts_count_forecast: forecastLinearNext(lastPosts, 0),
            saved_posts_actual: null,
            saved_posts_forecast: forecastLinearNext(lastSaved, 0),
          };
        } else {
          const nextMonth = nextMonthStartISO(snapshotDay);
          const lookback = MONTHLY_LOOKBACK;

          if (mode === "total") {
            // ✅ prever DELTA mensal usando basePoints (não cumulativo)
            const lastCum = chartPointsActual[chartPointsActual.length - 1];

            const lastDeltasReach = basePoints.slice(-lookback).map((p) => num(p.reach_actual));
            const lastDeltasPosts = basePoints.slice(-lookback).map((p) => num(p.posts_count_actual));
            const lastDeltasSaved = basePoints.slice(-lookback).map((p) => num(p.saved_posts_actual));

            const deltaReachPred = forecastLinearNext(lastDeltasReach, 0);
            const deltaPostsPred = forecastLinearNext(lastDeltasPosts, 0);
            const deltaSavedPred = forecastLinearNext(lastDeltasSaved, 0);

            const lastER = chartPointsActual.slice(-lookback).map((p) => num(p.engagement_rate_actual));
            const erPred = forecastEWMA(lastER, 0.35);

            forecastPoint = {
              date: nextMonth,
              reach_actual: null,
              reach_forecast: num(lastCum.reach_actual) + deltaReachPred,
              engagement_rate_actual: null,
              engagement_rate_forecast: erPred,
              posts_count_actual: null,
              posts_count_forecast: num(lastCum.posts_count_actual) + deltaPostsPred,
              saved_posts_actual: null,
              saved_posts_forecast: num(lastCum.saved_posts_actual) + deltaSavedPred,
            };
          } else {
            // monthly normal
            const lastReach = chartPointsActual.slice(-lookback).map((p) => num(p.reach_actual));
            const lastER = chartPointsActual.slice(-lookback).map((p) => num(p.engagement_rate_actual));
            const lastPosts = chartPointsActual.slice(-lookback).map((p) => num(p.posts_count_actual));
            const lastSaved = chartPointsActual.slice(-lookback).map((p) => num(p.saved_posts_actual));

            forecastPoint = {
              date: nextMonth,
              reach_actual: null,
              reach_forecast: forecastLinearNext(lastReach, 0),
              engagement_rate_actual: null,
              engagement_rate_forecast: forecastEWMA(lastER, 0.35),
              posts_count_actual: null,
              posts_count_forecast: forecastLinearNext(lastPosts, 0),
              saved_posts_actual: null,
              saved_posts_forecast: forecastLinearNext(lastSaved, 0),
            };
          }
        }
      }

      // ✅ chart = pontos reais + forecast
      const finalChart = forecastPoint ? [...chartPointsActual, forecastPoint] : chartPointsActual;
      setChartData(finalChart);

      // ======= Formato x Engajamento (concreto) =======
// regra: respeita o modo dos CARDS (daily/monthly/total)
let periodBucketsForFormat: string[] = [];
if (mode === "daily") periodBucketsForFormat = [toISODate(new Date(snapshotDay + "T00:00:00.000Z"))];
else if (mode === "monthly") periodBucketsForFormat = [monthStartISO(snapshotDay)];
else periodBucketsForFormat = buildDomain(mode, snapshotDay); // no total: lifetime (ajuste se quiser)

// agrega por media_type usando o SNAPSHOT do dia mais recente (igual você já faz)
type F = { reach: number; interactions: number; likes: number; comments: number; saved: number; posts: number };
const fmt = new Map<string, F>();

for (const m of medias) {
  const bucket = bucketISOFromPostedAt(m.posted_at, mode);

  // ✅ só considera mídias dentro do “período atual” do modo
  if (!periodBucketsForFormat.includes(bucket)) continue;

  const row = snapMap.get(m.media_id);
  const reach = num(row?.reach);
  const likes = num(row?.likes);
  const comments = num(row?.comments);
  const saved = num(row?.saved);
  const interactions = likes + comments + saved;

  const key = m.media_type || "UNKNOWN";
  const cur = fmt.get(key) ?? { reach: 0, interactions: 0, likes: 0, comments: 0, saved: 0, posts: 0 };

  cur.reach += reach;
  cur.interactions += interactions;
  cur.likes += likes;
  cur.comments += comments;
  cur.saved += saved;
  cur.posts += 1;

  fmt.set(key, cur);
}

const labelOf = (t: string) => {
  const up = (t || "").toUpperCase();
  if (up === "REEL") return "Reels";
  if (up === "CAROUSEL_ALBUM") return "Carrossel";
  if (up === "IMAGE") return "Imagem";
  if (up === "VIDEO") return "Vídeo";
  return "Outros";
};

const rows: FormatEngagementRow[] = Array.from(fmt.entries()).map(([mediaType, v]) => {
  const er = v.reach > 0 ? Number(((v.interactions / v.reach) * 100).toFixed(1)) : 0;
  return {
    label: labelOf(mediaType),
    mediaType,
    engagementRate: er,
    reach: v.reach,
    interactions: v.interactions,
  };
});

// ordena por ER desc e remove formatos zerados (opcional)
rows.sort((a, b) => b.engagementRate - a.engagementRate);

setFormatEngagement(rows);


      // ======= KPIs =======
      const currentMonthBucket = monthStartISO(snapshotDay);
      const previousMonthBucket = prevMonthStartISO(snapshotDay);

      const getPointByDate = (d: string) => kpiPoints.find((p) => p.date === d);
      const lastPoint = kpiPoints[kpiPoints.length - 1];

      let curReach = 0;
      let curSaved = 0;
      let curPosts = 0;
      let curER = 0;

      let prevReach = 0;
      let prevSaved = 0;
      let prevPosts = 0;
      let prevER = 0;

      if (mode === "daily") {
        const todayBucket = snapshotDay; // ✅ BR
        const yesterdayBucket = addDaysISO(snapshotDay, -1);

        const cur = getPointByDate(todayBucket);
        const prev = getPointByDate(yesterdayBucket);

        curReach = num(cur?.reach_actual);
        curSaved = num(cur?.saved_posts_actual);
        curPosts = num(cur?.posts_count_actual);
        curER = num(cur?.engagement_rate_actual);

        prevReach = num(prev?.reach_actual);
        prevSaved = num(prev?.saved_posts_actual);
        prevPosts = num(prev?.posts_count_actual);
        prevER = num(prev?.engagement_rate_actual);
      } else if (mode === "monthly") {
        const cur = getPointByDate(currentMonthBucket);
        const prev = getPointByDate(previousMonthBucket);

        curReach = num(cur?.reach_actual);
        curSaved = num(cur?.saved_posts_actual);
        curPosts = num(cur?.posts_count_actual);
        curER = num(cur?.engagement_rate_actual);

        prevReach = num(prev?.reach_actual);
        prevSaved = num(prev?.saved_posts_actual);
        prevPosts = num(prev?.posts_count_actual);
        prevER = num(prev?.engagement_rate_actual);
      } else {
        // ✅ TOTAL: KPI = último ponto lifetime
        curReach = num(lastPoint?.reach_actual);
        curSaved = num(lastPoint?.saved_posts_actual);
        curPosts = num(lastPoint?.posts_count_actual);
        curER = num(lastPoint?.engagement_rate_actual);

        // ✅ comparação: total acumulado até mês passado (lifetime)
        const prev = getPointByDate(previousMonthBucket);
        prevReach = num(prev?.reach_actual);
        prevSaved = num(prev?.saved_posts_actual);
        prevPosts = num(prev?.posts_count_actual);
        prevER = num(prev?.engagement_rate_actual);
      }

      setMetrics({
        totalReach: curReach,
        engagementRate: curER,
        postsPublished: curPosts,
        activeCampaigns: 0,
        savedPosts: curSaved,
      });

      setChanges({
        totalReachPct: pctChange(curReach, prevReach),
        engagementRatePct: pctChange(curER, prevER),
        postsPublishedPct: pctChange(curPosts, prevPosts),
        savedPostsPct: pctChange(curSaved, prevSaved),
      });
    } catch (e) {
      console.error("useDashboardData error:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClientId, mode, user?.id]);

return { metrics, changes, chartData, formatEngagement, loading, refetch: fetchDashboardData };
};
