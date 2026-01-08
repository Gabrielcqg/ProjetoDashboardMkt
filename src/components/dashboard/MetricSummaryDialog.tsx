import { useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus, BarChart3, Sparkles } from "lucide-react";

type Mode = "daily" | "monthly" | "total";

type Metrics = {
  totalReach: number;
  engagementRate: number;
  postsPublished: number;
  activeCampaigns: number;
  savedPosts: number;
};

type Changes = {
  totalReachPct: number | null;
  engagementRatePct: number | null;
  postsPublishedPct: number | null;
  savedPostsPct: number | null;
};

type ChartPoint = {
  date: string;
  reach_actual: number | null;
  reach_forecast: number | null;
  engagement_rate_actual: number | null;
  engagement_rate_forecast: number | null;
  posts_count_actual: number | null;
  posts_count_forecast: number | null;
  saved_posts_actual: number | null;
  saved_posts_forecast: number | null;
};

type FormatEngagementRow = {
  label: string;
  mediaType: string;
  engagementRate: number;
  reach: number;
  interactions: number;
};

function isNum(v: any): v is number {
  return typeof v === "number" && Number.isFinite(v);
}

function fmtPct(v: number | null | undefined) {
  if (!isNum(v)) return "—";
  const s = v > 0 ? `+${v.toFixed(1)}%` : `${v.toFixed(1)}%`;
  return s;
}

function fmtInt(v: any) {
  if (!isNum(v)) return "—";
  return Math.round(v).toLocaleString();
}

function fmt1(v: any) {
  if (!isNum(v)) return "—";
  return v.toFixed(1);
}

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function lastRealPoint(chartData: ChartPoint[], key: keyof ChartPoint) {
  for (let i = chartData.length - 1; i >= 0; i--) {
    const v = chartData[i][key];
    if (v !== null && v !== undefined) return { p: chartData[i], i };
  }
  return null;
}

function lastForecastPoint(chartData: ChartPoint[], key: keyof ChartPoint) {
  for (let i = chartData.length - 1; i >= 0; i--) {
    const v = chartData[i][key];
    if (v !== null && v !== undefined) return { p: chartData[i], i };
  }
  return null;
}

function trendFromSeries(values: number[]) {
  // tendência simples: compara média dos 3 últimos vs 3 anteriores
  if (values.length < 6) return { dir: "flat" as const, strength: 0 };

  const a = values.slice(-3);
  const b = values.slice(-6, -3);

  const avg = (arr: number[]) => arr.reduce((s, x) => s + x, 0) / arr.length;
  const avA = avg(a);
  const avB = avg(b);

  if (avB === 0) {
    if (avA === 0) return { dir: "flat" as const, strength: 0 };
    return { dir: "up" as const, strength: 100 };
  }

  const pct = ((avA - avB) / avB) * 100;
  if (pct > 3) return { dir: "up" as const, strength: pct };
  if (pct < -3) return { dir: "down" as const, strength: pct };
  return { dir: "flat" as const, strength: pct };
}

function insightTone(pct: number | null) {
  if (!isNum(pct)) return "neutral" as const;
  if (pct > 2) return "good" as const;
  if (pct < -2) return "bad" as const;
  return "neutral" as const;
}

function toneStyles(tone: "good" | "bad" | "neutral") {
  // classes suaves no dark (sem estourar)
  if (tone === "good") return "border-emerald-500/25 bg-emerald-500/5 text-emerald-200";
  if (tone === "bad") return "border-rose-500/25 bg-rose-500/5 text-rose-200";
  return "border-slate-500/20 bg-slate-500/5 text-slate-200";
}

function ToneIcon({ tone }: { tone: "good" | "bad" | "neutral" }) {
  if (tone === "good") return <TrendingUp className="h-4 w-4 text-emerald-300" />;
  if (tone === "bad") return <TrendingDown className="h-4 w-4 text-rose-300" />;
  return <Minus className="h-4 w-4 text-slate-300" />;
}

export function MetricSummaryDialog(props: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  mode: Mode;
  selectedClientId: string | null;
  metrics: Metrics;
  changes: Changes;
  chartData: ChartPoint[];
  formatEngagement: FormatEngagementRow[];
}) {
  const { open, onOpenChange, mode, selectedClientId, metrics, changes, chartData, formatEngagement } = props;

  const periodLabel = mode === "daily" ? "Diário" : mode === "monthly" ? "Mensal" : "Total";
  const scopeLabel = selectedClientId ? "Cliente" : "Todos os clientes";

  const computed = useMemo(() => {
    const reachReal = lastRealPoint(chartData, "reach_actual")?.p?.reach_actual ?? null;
    const reachForecast = lastForecastPoint(chartData, "reach_forecast")?.p?.reach_forecast ?? null;

    const erReal = lastRealPoint(chartData, "engagement_rate_actual")?.p?.engagement_rate_actual ?? null;
    const erForecast = lastForecastPoint(chartData, "engagement_rate_forecast")?.p?.engagement_rate_forecast ?? null;

    // série real (sem forecast) pra tendência
    const reachSeries = chartData
      .map((p) => p.reach_actual)
      .filter((v): v is number => isNum(v));

    const erSeries = chartData
      .map((p) => p.engagement_rate_actual)
      .filter((v): v is number => isNum(v));

    const tReach = trendFromSeries(reachSeries);
    const tER = trendFromSeries(erSeries);

    // crescimento previsto (próximo - último real)
    const reachPredDeltaPct =
      isNum(reachReal) && isNum(reachForecast) && reachReal !== 0
        ? ((reachForecast - reachReal) / reachReal) * 100
        : null;

    const erPredDeltaPct =
      isNum(erReal) && isNum(erForecast) && erReal !== 0
        ? ((erForecast - erReal) / erReal) * 100
        : null;


    // média do período (últimos 6 pontos reais)
    const avg6 = (arr: number[]) => {
      const xs = arr.slice(-6);
      if (xs.length === 0) return 0;
      return xs.reduce((s, x) => s + x, 0) / xs.length;
    };

    const avgReach = avg6(reachSeries);
    const avgER = avg6(erSeries);

    return {
      reachReal,
      reachForecast,
      erReal,
      erForecast,
      tReach,
      tER,
      reachPredDeltaPct,
      erPredDeltaPct,
      avgReach,
      avgER,
      realPoints: reachSeries.length,
      forecastPoints:
        chartData.filter((p) => isNum(p.reach_forecast) || isNum(p.engagement_rate_forecast)).length,
    };
  }, [chartData]);

  // ===== Insights com lógica =====
  const insights = useMemo(() => {
    const out: Array<{
      tone: "good" | "bad" | "neutral";
      title: string;
      text: string;
      right?: string;
    }> = [];

    // 1) Posts publicados (variação)
    const tonePosts = insightTone(changes.postsPublishedPct);
    const postsTxt =
      tonePosts === "good"
        ? "Você publicou mais do que no período anterior."
        : tonePosts === "bad"
        ? "Você publicou menos do que no período anterior."
        : "Volume de posts está estável em relação ao período anterior.";

    out.push({
      tone: tonePosts,
      title: "Posts publicados",
      text: postsTxt,
      right: fmtPct(changes.postsPublishedPct),
    });

    // 2) Previsão (alcance)
    if (isNum(computed.reachPredDeltaPct)) {
      const tone = computed.reachPredDeltaPct >= 0 ? "good" : "bad";
      out.push({
        tone,
        title: "Previsão para o próximo período",
        text:
          computed.reachPredDeltaPct >= 0
            ? `Projeção indica alta de ${Math.abs(computed.reachPredDeltaPct).toFixed(1)}% no alcance.`
            : `Projeção indica queda de ${Math.abs(computed.reachPredDeltaPct).toFixed(1)}% no alcance.`,
        right: fmtInt(computed.reachForecast),
      });
    } else {
      out.push({
        tone: "neutral",
        title: "Previsão para o próximo período",
        text: "Ainda não há base suficiente para uma projeção confiável.",
      });
    }

    // 3) Média do período
    const avgLabel =
      mode === "daily"
        ? "Média diária (últimos dias)"
        : "Média mensal (últimos meses)";

    out.push({
      tone: "neutral",
      title: avgLabel,
      text: `Alcance médio: ${fmtInt(computed.avgReach)} • ER médio: ${fmt1(computed.avgER)}%`,
    });

    return out;
  }, [changes.postsPublishedPct, computed, mode]);

  // ===== Formato x Engajamento (top 4) =====
  const topFormats = useMemo(() => {
    const rows = [...(formatEngagement ?? [])]
      .filter((r) => isNum(r.engagementRate) && r.engagementRate > 0)
      .sort((a, b) => b.engagementRate - a.engagementRate)
      .slice(0, 4);

    const maxER = rows.length ? Math.max(...rows.map((r) => r.engagementRate)) : 0;

    return { rows, maxER: maxER > 0 ? maxER : 1 };
  }, [formatEngagement]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Resumo • {periodLabel} • {scopeLabel}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* ===== LEFT (cards + insights) ===== */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="glass-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground">Total Geral</div>
                    <div className="text-3xl font-bold text-foreground">{fmtInt(metrics.totalReach)}</div>
                  </div>
                  <Badge variant="outline" className="border-border/60">
                    Real
                  </Badge>
                </div>
                <div className="mt-3 text-sm text-muted-foreground">
                  Engajamento: <span className="text-foreground font-medium">{fmt1(metrics.engagementRate)}%</span>
                </div>
              </Card>

              <Card className="glass-card p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm text-muted-foreground">Taxa de Crescimento</div>
                    <div
                      className={[
                        "text-3xl font-bold",
                        isNum(changes.totalReachPct)
                          ? changes.totalReachPct >= 0
                            ? "text-emerald-300"
                            : "text-rose-300"
                          : "text-foreground",
                      ].join(" ")}
                    >
                      {fmtPct(changes.totalReachPct)}
                    </div>
                  </div>
                  <Badge variant="outline" className="border-border/60">
                    vs período anterior
                  </Badge>
                </div>
                <div className="mt-3 text-sm text-muted-foreground">
                  Posts: <span className="text-foreground font-medium">{fmtInt(metrics.postsPublished)}</span> •
                  Saves: <span className="text-foreground font-medium">{fmtInt(metrics.savedPosts)}</span>
                </div>
              </Card>
            </div>

            {/* bloco “Real / Previsto” (bonito e espaçado) */}
            <Card className="glass-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-medium text-foreground flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-primary" />
                  Real × Previsto (próximo período)
                </div>
                <Badge variant="outline" className="border-border/60">
                  {periodLabel}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-lg border border-border/40 bg-background/30 p-4">
                  <div className="text-xs text-muted-foreground">Valor Real (histórico)</div>
                  <div className="mt-1 text-2xl font-bold text-foreground">{fmtInt(computed.reachReal)}</div>
                </div>

                <div className="rounded-lg border border-border/40 bg-background/30 p-4">
                  <div className="text-xs text-muted-foreground">Valor Previsto (projeção)</div>
                  <div className="mt-1 text-2xl font-bold text-foreground">{fmtInt(computed.reachForecast)}</div>
                </div>
              </div>
            </Card>

            {/* INSIGHTS (layout igual seu print: caixas com “margem pintando”, ícone e texto) */}
            <Card className="glass-card p-5">
              <div className="text-sm font-medium text-foreground mb-3">Insights recentes</div>

              <div className="space-y-3">
                {insights.map((it, idx) => {
                  const styles = toneStyles(it.tone);
                  return (
                    <div
                      key={idx}
                      className={[
                        "flex items-center justify-between rounded-lg border p-4",
                        styles,
                      ].join(" ")}
                    >
                      <div className="flex items-center gap-3">
                        <ToneIcon tone={it.tone} />
                        <div className="space-y-0.5">
                          <div className="text-sm font-medium text-foreground/90">{it.title}</div>
                          <div className="text-sm text-muted-foreground">{it.text}</div>
                        </div>
                      </div>

                      {it.right && (
                        <div className="text-sm font-semibold text-foreground/90">
                          {it.right}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* ===== RIGHT (format + quick summary) ===== */}
          <div className="space-y-4">
            <Card className="glass-card p-5">
              <div className="text-sm font-medium text-foreground mb-3">Formato × Engajamento</div>

              {topFormats.rows.length ? (
                <div className="space-y-3">
                  {topFormats.rows.map((r) => {
                    const w = clamp((r.engagementRate / topFormats.maxER) * 100, 6, 100);
                    return (
                      <div key={r.mediaType} className="space-y-1.5">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">{r.label}</span>
                          <span className="text-foreground font-medium">{r.engagementRate.toFixed(1)}%</span>
                        </div>

                        <div className="h-2 rounded-full bg-muted/30 overflow-hidden">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${w}%` }} />
                        </div>

                        <div className="text-[11px] text-muted-foreground">
                          Alcance: {fmtInt(r.reach)} • Interações: {fmtInt(r.interactions)}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">Sem dados suficientes no período.</div>
              )}
            </Card>

            <Card className="glass-card p-5">
              <div className="text-sm font-medium text-foreground mb-2">Resumo rápido</div>
              <div className="text-sm text-muted-foreground space-y-1">
                <div>• Pontos reais: {computed.realPoints}</div>
                <div>• Pontos previstos: {computed.forecastPoints}</div>
                <div>• Período: {periodLabel}</div>
                <div>• Escopo: {selectedClientId ? "Cliente selecionado" : "Todos os clientes"}</div>
              </div>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
