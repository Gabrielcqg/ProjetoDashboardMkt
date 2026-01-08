import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Cell,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

type Mode = "daily" | "monthly" | "total";

interface FormatEngagementProps {
  clientId?: string | null;
  mode: Mode;
}

type Row = {
  format: string;
  engagement: number; // ER %
  count: number;
  reach: number;
  interactions: number;
  color: string;
};

const toISODate = (d: Date) => d.toISOString().slice(0, 10);

// Brasil -03 (fixo)
const dayStartUtcBR = (isoDay: string) => new Date(`${isoDay}T00:00:00-03:00`).toISOString();
const dayEndUtcBR = (isoDay: string) => new Date(`${isoDay}T23:59:59.999-03:00`).toISOString();

const monthStartISO = (refDayISO: string) => {
  const d = new Date(refDayISO + "T00:00:00.000Z");
  return toISODate(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)));
};

const num = (v: any) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};

function mapFormat(mediaType?: string | null, mediaProductType?: string | null) {
  const mt = String(mediaType ?? "").toUpperCase();
  const mpt = String(mediaProductType ?? "").toUpperCase();

  if (mpt === "REELS") return "Reels";
  if (mpt === "STORY") return "Stories";
  if (mt === "CAROUSEL_ALBUM") return "Carrossel";
  if (mt === "IMAGE") return "Imagem";
  if (mt === "VIDEO") return "Vídeo";
  if (mpt === "FEED") return "Feed";
  return "Post";
}

const palette = [
  "hsl(var(--primary))",
  "hsl(var(--aurora))",
  "hsl(var(--accent))",
  "hsl(var(--muted))",
];

// Tooltip futurista (sem cursor branco)
function FuturisticTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload as Row;

  return (
    <div
      className="
        rounded-xl border border-border/60
        bg-background/70 backdrop-blur-md
        shadow-[0_12px_40px_rgba(0,0,0,0.45)]
        px-4 py-3
      "
    >
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold text-foreground">{d.format}</p>
        <span className="text-xs text-muted-foreground">{d.count} posts</span>
      </div>

      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-sm font-medium text-primary">ER</span>
        <span className="text-sm font-semibold text-foreground">{d.engagement.toFixed(1)}%</span>
      </div>

      <div className="mt-2 text-xs text-muted-foreground flex gap-3">
        <span>Alcance {d.reach.toLocaleString()}</span>
        <span>Interações {d.interactions.toLocaleString()}</span>
      </div>
    </div>
  );
}

export const FormatEngagement = ({ clientId, mode }: FormatEngagementProps) => {
  const { user } = useAuth();

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLatestSnapshotDay = async (): Promise<string | null> => {
    let q = supabase
      .from("instagram_media_daily")
      .select("day")
      .order("day", { ascending: false })
      .limit(1);

    if (clientId) q = q.eq("client_id", clientId);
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
      .select("media_id, posted_at, media_type, media_product_type")
      .gte("posted_at", startUTC)
      .lte("posted_at", endUTC);

    if (clientId) q = q.eq("client_id", clientId);
    if (user?.id) q = q.eq("user_id", user.id);

    const { data, error } = await q;
    if (error) throw error;

    return (data ?? []).map((r: any) => ({
      media_id: String(r.media_id),
      posted_at: String(r.posted_at),
      media_type: r.media_type as string | null,
      media_product_type: r.media_product_type as string | null,
    }));
  };

  const fetchSnapshotsForMediaIds = async (snapshotDay: string, mediaIds: string[]) => {
    if (mediaIds.length === 0) return new Map<string, any>();

    let q = supabase
      .from("instagram_media_daily")
      .select("media_id, reach, saved, likes, comments")
      .eq("day", snapshotDay)
      .in("media_id", mediaIds);

    if (clientId) q = q.eq("client_id", clientId);
    if (user?.id) q = q.eq("user_id", user.id);

    const { data, error } = await q;
    if (error) throw error;

    const map = new Map<string, any>();
    for (const r of data ?? []) map.set(String((r as any).media_id), r);
    return map;
  };

  useEffect(() => {
    let alive = true;

    const run = async () => {
      if (!user?.id) return;
      setLoading(true);

      try {
        const latestDay = await fetchLatestSnapshotDay();
        const snapshotDay = latestDay ?? toISODate(new Date());

        let startISO = snapshotDay;
        let endISO = snapshotDay;

        if (mode === "daily") {
          startISO = snapshotDay;
          endISO = snapshotDay;
        } else if (mode === "monthly") {
          startISO = monthStartISO(snapshotDay);
          endISO = snapshotDay;
        } else {
          startISO = "2024-01-01";
          endISO = snapshotDay;
        }

        const medias = await fetchMediaForRange(startISO, endISO);
        const mediaIds = medias.map((m) => m.media_id);
        const snapMap = await fetchSnapshotsForMediaIds(snapshotDay, mediaIds);

        type Agg = { reach: number; interactions: number; posts: number };
        const agg = new Map<string, Agg>();

        for (const m of medias) {
          const fmt = mapFormat(m.media_type, m.media_product_type);
          const snap = snapMap.get(m.media_id);

          const reach = num(snap?.reach);
          const saved = num(snap?.saved);
          const likes = num(snap?.likes);
          const comments = num(snap?.comments);
          const interactions = likes + comments + saved;

          const cur = agg.get(fmt) ?? { reach: 0, interactions: 0, posts: 0 };
          cur.reach += reach;
          cur.interactions += interactions;
          cur.posts += 1;
          agg.set(fmt, cur);
        }

        const computed: Row[] = Array.from(agg.entries())
          .map(([format, a], idx) => {
            const er = a.reach > 0 ? Number(((a.interactions / a.reach) * 100).toFixed(1)) : 0;
            return {
              format,
              engagement: er,
              count: a.posts,
              reach: a.reach,
              interactions: a.interactions,
              color: palette[idx % palette.length],
            };
          })
          .sort((a, b) => b.engagement - a.engagement);

        if (!alive) return;
        setRows(computed);
      } catch (e) {
        console.error("FormatEngagement error:", e);
        if (!alive) return;
        setRows([]);
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    };

    run();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId, mode, user?.id]);

  const top = useMemo(() => (rows.length ? rows[0] : null), [rows]);

  const xMax = useMemo(() => {
    // deixa folga no eixo X pra não encostar na borda
    const max = rows.reduce((m, r) => Math.max(m, r.engagement), 0);
    if (max <= 0) return 10;
    return Math.ceil(max * 1.15); // +15% de folga
  }, [rows]);

  const subtitle = useMemo(() => {
    if (loading) return "Carregando dados reais…";
    if (!rows.length) return "Sem dados suficientes no período selecionado.";
    return `${top?.format} está performando melhor (${top?.engagement.toFixed(1)}% ER)`;
  }, [rows, top, loading]);

  return (
    <Card className="glass-card">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Formato × Engajamento
        </CardTitle>
        <p className="text-xs text-muted-foreground">{subtitle}</p>
      </CardHeader>

      <CardContent className="pt-2">
        {loading ? (
          <div className="h-[210px] flex items-center justify-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <LoadingSpinner size="sm" />
              <span>Calculando…</span>
            </div>
          </div>
        ) : rows.length === 0 ? (
          <div className="h-[210px] flex items-center justify-center text-sm text-muted-foreground">
            Nenhum post encontrado nesse período.
          </div>
        ) : (
          <>
            <div className="h-[210px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={rows}
                  layout="vertical"
                  margin={{ top: 8, right: 18, left: 18, bottom: 6 }}
                  barCategoryGap={12}
                >
                  <CartesianGrid stroke="hsl(var(--border))" strokeOpacity={0.25} horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, xMax]}
                    axisLine={false}
                    tickLine={false}
                    className="text-xs text-muted-foreground"
                    tickFormatter={(v) => `${Number(v).toFixed(0)}%`}
                  />

                  <YAxis
                    type="category"
                    dataKey="format"
                    axisLine={false}
                    tickLine={false}
                    className="text-xs text-muted-foreground"
                    width={90}
                  />

                  <Tooltip cursor={false} content={<FuturisticTooltip />} />

                  <Bar
                    dataKey="engagement"
                    radius={[10, 10, 10, 10]}
                    barSize={22}
                    background={{ fill: "rgba(255,255,255,0.04)", radius: 10 }}
                  >
                    {rows.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 space-y-2">
              {rows.slice(0, 3).map((item, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{item.format}</span>
                  <span className="font-medium text-foreground">{item.count} posts</span>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};
