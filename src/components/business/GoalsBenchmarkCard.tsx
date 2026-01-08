import { useEffect, useMemo, useState } from "react";
import { BarChart3, TrendingDown, TrendingUp, Target, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useDashboardData } from "@/hooks/useDashboardData";
import { EditGoalsDialog } from "@/components/business/EditGoalsDialog";

type PeriodMode = "daily" | "monthly" | "total";

type GoalRow = {
  id?: string;
  user_id: string;
  client_id: string | null;
  period: string;
  reach_goal: number | null;
  engagement_rate_goal: number | null;
  posts_goal: number | null;
  saved_goal: number | null;
};

function periodKeyFromMode(mode: PeriodMode) {
  if (mode === "daily") return "daily";
  if (mode === "monthly") return "monthly";
  return "lifetime";
}

const num = (v: any) => {
  const n = Number(v ?? 0);
  return Number.isFinite(n) ? n : 0;
};

const clampPct = (v: number) => Math.max(0, Math.min(100, v));

const fmtCompact = (value: number, unit = "") => {
  if (unit === "%") return `${value.toFixed(1)}%`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M${unit}`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}k${unit}`;
  return `${Math.round(value).toLocaleString()}${unit}`;
};

function mean(arr: number[]) {
  if (!arr.length) return 0;
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

function daysInMonthFromISO(todayISO: string) {
  const [y, m] = todayISO.split("-").map(Number);
  return new Date(y, m, 0).getDate(); // mês 1-based no Date quando usa (y, m, 0)
}

function dayOfMonthFromISO(todayISO: string) {
  return Number(todayISO.slice(8, 10));
}

function colorFromDelta(deltaPct: number) {
  if (deltaPct >= 8) return "text-green-500";
  if (deltaPct >= 0) return "text-primary";
  if (deltaPct >= -8) return "text-yellow-500";
  return "text-red-500";
}

type PacingStatus = "above" | "on_track" | "attention" | "risk";

function badgeFromPacingStatus(s: PacingStatus) {
  if (s === "above") return { label: "Acima da meta", className: "bg-green-500 text-white" };
  if (s === "on_track") return { label: "No ritmo", className: "bg-primary text-white" };
  if (s === "attention") return { label: "Atenção", className: "bg-yellow-500 text-white" };
  return { label: "Risco", className: "bg-red-500 text-white" };
}

function statusFromProjection(projected: number, goal: number | null) {
  if (!goal || goal <= 0) return null;

  const ratio = projected / goal; // <1 = abaixo da meta

  // thresholds SaaS
  if (ratio >= 1.05) return "above";
  if (ratio >= 0.95) return "on_track";
  if (ratio >= 0.8) return "attention";
  return "risk";
}



export function GoalsBenchmarkCard({
  clientId,
  mode = "monthly",
}: {
  clientId: string;
  mode?: PeriodMode;
}) {
  const { user } = useAuth();

  // ✅ Histórico (Média 3M / Top 6M) e também serve pra manter o layout com “cards”
  const monthly = useDashboardData(clientId, "monthly");

  // ✅ Mês atual dia-a-dia para projeção SaaS
  const daily = useDashboardData(clientId, "daily");

  // ✅ metas (cliente + global)
  const [globalGoals, setGlobalGoals] = useState<GoalRow | null>(null);
  const [clientGoals, setClientGoals] = useState<GoalRow | null>(null);
  const [goalsLoading, setGoalsLoading] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);

  const periodKey = useMemo(() => periodKeyFromMode(mode), [mode]);
  const effectiveGoals = useMemo(() => clientGoals ?? globalGoals ?? null, [clientGoals, globalGoals]);

  const fetchGoals = async () => {
    if (!user?.id) return;
    setGoalsLoading(true);
    try {
      const { data: g, error: gErr } = await supabase
        .from("client_goals")
        .select("*")
        .eq("user_id", user.id)
        .eq("period", periodKey)
        .is("client_id", null)
        .maybeSingle();

      if (gErr) throw gErr;

      const { data: c, error: cErr } = await supabase
        .from("client_goals")
        .select("*")
        .eq("user_id", user.id)
        .eq("client_id", clientId)
        .eq("period", periodKey)
        .maybeSingle();

      if (cErr) throw cErr;

      setGlobalGoals((g as any) ?? null);
      setClientGoals((c as any) ?? null);
    } catch (e) {
      console.error("[GoalsBenchmarkCard] fetchGoals error:", e);
      setGlobalGoals(null);
      setClientGoals(null);
    } finally {
      setGoalsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, clientId, periodKey]);

  // ==========================
  // ✅ stats do HISTÓRICO mensal
  // ==========================
  const monthlyStats = useMemo(() => {
    const actual = (monthly.chartData || []).filter((p: any) => p.reach_actual != null);
    if (!actual.length) {
      return {
        avg3: { reach: 0, er: 0, posts: 0, saved: 0 },
        top6: { reach: 0, er: 0, posts: 0, saved: 0 },
      };
    }

    // último bucket = mês atual → exclui
    const hist = actual.slice(0, -1);
    const last3 = hist.slice(-3);
    const last6 = hist.slice(-6);

    const avg3 = {
      reach: mean(last3.map((p: any) => num(p.reach_actual))),
      er: mean(last3.map((p: any) => num(p.engagement_rate_actual))),
      posts: mean(last3.map((p: any) => num(p.posts_count_actual))),
      saved: mean(last3.map((p: any) => num(p.saved_posts_actual))),
    };

    const top6 = {
      reach: Math.max(0, ...last6.map((p: any) => num(p.reach_actual))),
      er: Math.max(0, ...last6.map((p: any) => num(p.engagement_rate_actual))),
      posts: Math.max(0, ...last6.map((p: any) => num(p.posts_count_actual))),
      saved: Math.max(0, ...last6.map((p: any) => num(p.saved_posts_actual))),
    };

    return { avg3, top6 };
  }, [monthly.chartData]);

  // ==================================
  // ✅ MTD REAL + PROJEÇÃO (SaaS pacing)
  // ==================================
  const pacing = useMemo(() => {
    // daily.chartData: mês atual 1..hoje, + 1 forecast (amanhã) no fim
    const raw = daily.chartData || [];
    const actual = raw.filter((p: any) => p.reach_actual != null);

    if (!actual.length) {
      return {
        todayISO: null as string | null,
        dayOfMonth: 0,
        daysInMonth: 0,
        mtd: { reach: 0, posts: 0, saved: 0, er: 0 },
        projected: { reach: 0, posts: 0, saved: 0, er: 0 },
        confidenceLabel: "—",
      };
    }

    const todayISO = actual[actual.length - 1].date as string;
    const dom = dayOfMonthFromISO(todayISO);
    const dim = daysInMonthFromISO(todayISO);

    // soma acumulada do mês
    const reachSum = actual.reduce((s: number, p: any) => s + num(p.reach_actual), 0);
    const postsSum = actual.reduce((s: number, p: any) => s + num(p.posts_count_actual), 0);
    const savedSum = actual.reduce((s: number, p: any) => s + num(p.saved_posts_actual), 0);

    // ER acumulado por aproximação: interações ≈ reach * ER%
    const interactionsEst = actual.reduce((s: number, p: any) => {
      const r = num(p.reach_actual);
      const er = num(p.engagement_rate_actual);
      return s + r * (er / 100);
    }, 0);
    const erCum = reachSum > 0 ? Number(((interactionsEst / reachSum) * 100).toFixed(1)) : 0;

    // projeção run-rate
    const factor = dom > 0 ? dim / dom : 1;

    const reachProj = Math.round(reachSum * factor);
    const postsProj = Number((postsSum * factor).toFixed(1));
    const savedProj = Math.round(savedSum * factor);

    // ER projetado: usa ER cumulativo (estável) — simples e consistente
    const erProj = erCum;

    // confiança “SaaS”: quanto mais perto do fim do mês, melhor
    let confidenceLabel = "Baixa";
    if (dom >= 20) confidenceLabel = "Alta";
    else if (dom >= 10) confidenceLabel = "Média";

    return {
      todayISO,
      dayOfMonth: dom,
      daysInMonth: dim,
      mtd: { reach: reachSum, posts: postsSum, saved: savedSum, er: erCum },
      projected: { reach: reachProj, posts: postsProj, saved: savedProj, er: erProj },
      confidenceLabel,
    };
  }, [daily.chartData]);

    // ✅ formatos reais do mês atual (vindo do useDashboardData monthly)
  const topFormats = useMemo(() => {
    const rows = monthly.formatEngagement || [];
    const sortedByER = [...rows].sort((a, b) => (b.engagementRate ?? 0) - (a.engagementRate ?? 0));
    const sortedByReach = [...rows].sort((a, b) => (b.reach ?? 0) - (a.reach ?? 0));

    return {
      bestER: sortedByER.slice(0, 2),
      bestReach: sortedByReach.slice(0, 2),
    };
  }, [monthly.formatEngagement]);

  const suggestions = useMemo(() => {
    const g = effectiveGoals;
    if (!g) return [];

    // dias restantes do mês (com base no "todayISO" do pacing)
    const daysLeft = Math.max(0, pacing.daysInMonth - pacing.dayOfMonth);
    const daysDone = Math.max(1, pacing.dayOfMonth);

    const mtdReach = pacing.mtd.reach;
    const mtdPosts = pacing.mtd.posts;
    const mtdSaved = pacing.mtd.saved;
    const mtdER = pacing.mtd.er;

    const out: Array<{ title: string; detail: string }> = [];

    // helper pra dizer se precisa acelerar vs ritmo atual
    const accelHint = (needPerDay: number, currentPerDay: number) => {
      if (currentPerDay <= 0) return "";
      const delta = ((needPerDay - currentPerDay) / currentPerDay) * 100;
      if (!Number.isFinite(delta)) return "";
      const sign = delta >= 0 ? "+" : "";
      return ` • isso é ${sign}${delta.toFixed(0)}% vs seu ritmo atual`;
    };

    // ✅ REACH
    if (g.reach_goal && g.reach_goal > 0) {
      const remaining = g.reach_goal - mtdReach;
      if (remaining > 0 && daysLeft > 0) {
        const needPerDay = remaining / daysLeft;
        const curPerDay = mtdReach / daysDone;
        out.push({
          title: "Alcance",
          detail: `Faltam ${Math.round(remaining).toLocaleString()} para a meta. Precisa de ~${Math.round(needPerDay).toLocaleString()}/dia até o fim do mês${accelHint(
            needPerDay,
            curPerDay
          )}.`,
        });
      } else if (remaining <= 0) {
        out.push({
          title: "Alcance",
          detail: `Meta batida ✅ Você já passou ${Math.round(Math.abs(remaining)).toLocaleString()} acima da meta.`,
        });
      }
    }

    // ✅ POSTS
    if (g.posts_goal && g.posts_goal > 0) {
      const remaining = num(g.posts_goal) - mtdPosts;
      if (remaining > 0 && daysLeft > 0) {
        const needPerDay = remaining / daysLeft;
        const needPerWeek = needPerDay * 7;
        const curPerDay = mtdPosts / daysDone;
        out.push({
          title: "Posts",
          detail: `Faltam ${remaining.toFixed(1)} posts para a meta. Precisa de ~${needPerWeek.toFixed(
            1
          )}/semana (${needPerDay.toFixed(2)}/dia)${accelHint(needPerDay, curPerDay)}.`,
        });
      } else if (remaining <= 0) {
        out.push({
          title: "Posts",
          detail: `Meta batida ✅ Você está ${Math.abs(remaining).toFixed(1)} posts acima.`,
        });
      }
    }

    // ✅ SALVOS
    if (g.saved_goal && g.saved_goal > 0) {
      const remaining = num(g.saved_goal) - mtdSaved;
      if (remaining > 0 && daysLeft > 0) {
        const needPerDay = remaining / daysLeft;
        const curPerDay = mtdSaved / daysDone;
        out.push({
          title: "Salvos",
          detail: `Faltam ${Math.round(remaining).toLocaleString()} salvos. Precisa de ~${Math.round(
            needPerDay
          ).toLocaleString()}/dia${accelHint(needPerDay, curPerDay)}.`,
        });
      } else if (remaining <= 0) {
        out.push({
          title: "Salvos",
          detail: `Meta batida ✅ Você está ${Math.round(Math.abs(remaining)).toLocaleString()} acima.`,
        });
      }
    }

    // ✅ ER
    if (g.engagement_rate_goal && g.engagement_rate_goal > 0) {
      const gap = num(g.engagement_rate_goal) - mtdER;
      if (gap > 0.1) {
        const best = topFormats.bestER?.[0];
        const best2 = topFormats.bestER?.[1];

        out.push({
          title: "Engajamento (ER)",
          detail:
            `Você precisa subir ~${gap.toFixed(1)} p.p. para bater a meta. ` +
            (best
              ? `No mês atual, seu melhor formato em ER é **${best.label}** (${best.engagementRate.toFixed(
                  1
                )}%)` +
                (best2 ? ` seguido de **${best2.label}** (${best2.engagementRate.toFixed(1)}%).` : ".")
              : "Ainda sem dados suficientes por formato neste mês."),
        });
      } else {
        out.push({
          title: "Engajamento (ER)",
          detail: `Você está no ritmo da meta de ER ✅ (ER atual ${mtdER.toFixed(1)}%).`,
        });
      }
    }

    // ✅ recomendação “tática” baseada no objetivo em risco
    // (bem SaaS, mas ainda 100% data-driven)
    const wantsReach = g.reach_goal && g.reach_goal > 0 && pacing.projected.reach < g.reach_goal;
    const wantsER = g.engagement_rate_goal && g.engagement_rate_goal > 0 && pacing.projected.er < g.engagement_rate_goal;

    if (wantsReach) {
      const bestR = topFormats.bestReach?.[0];
      if (bestR) {
        out.push({
          title: "Tática (Alcance)",
          detail: `Para acelerar alcance, priorize **${bestR.label}** (maior reach no mês: ${bestR.reach.toLocaleString()}).`,
        });
      }
    }

    if (wantsER) {
      const bestE = topFormats.bestER?.[0];
      if (bestE) {
        out.push({
          title: "Tática (ER)",
          detail: `Para subir ER, replique **${bestE.label}** (melhor ER no mês: ${bestE.engagementRate.toFixed(
            1
          )}%).`,
        });
      }
    }

    return out;
  }, [effectiveGoals, pacing, topFormats]);


  // ==================================
  // ✅ “Linhas” no estilo benchmark SaaS
  // ==================================
  const rows = useMemo(() => {
    const g = effectiveGoals;

    const make = (
      label: string,
      current: number,
      avg: number,
      top: number,
      goal: number | null,
      projected: number,
      unit = ""
    ) => {
      const vsAvg = avg > 0 ? ((current - avg) / avg) * 100 : 0;
      const deltaColor = colorFromDelta(vsAvg);
      const Icon = vsAvg >= 0 ? TrendingUp : TrendingDown;

      const denom = Math.max(goal ?? 0, top ?? 0, projected ?? 0, 1);
      const prog = clampPct((current / denom) * 100);

      const status = statusFromProjection(projected, goal);
      const badge = status ? badgeFromPacingStatus(status) : null;

      return {
        label,
        current,
        avg,
        top,
        goal,
        projected,
        unit,
        vsAvg,
        deltaColor,
        Icon,
        prog,
        badge,
      };
    };

    return [
      make(
        "Alcance (MTD)",
        pacing.mtd.reach,
        monthlyStats.avg3.reach,
        monthlyStats.top6.reach,
        g?.reach_goal ?? null,
        pacing.projected.reach,
        ""
      ),
      make(
        "Taxa de Engajamento (MTD)",
        pacing.mtd.er,
        monthlyStats.avg3.er,
        monthlyStats.top6.er,
        g?.engagement_rate_goal ?? null,
        pacing.projected.er,
        "%"
      ),
      make(
        "Posts (MTD)",
        pacing.mtd.posts,
        monthlyStats.avg3.posts,
        monthlyStats.top6.posts,
        g?.posts_goal ?? null,
        pacing.projected.posts,
        ""
      ),
      make(
        "Salvos (MTD)",
        pacing.mtd.saved,
        monthlyStats.avg3.saved,
        monthlyStats.top6.saved,
        g?.saved_goal ?? null,
        pacing.projected.saved,
        ""
      ),
    ];
  }, [effectiveGoals, monthlyStats, pacing]);

  const overall = useMemo(() => {
    const withGoal = rows.filter((r) => (r.goal ?? 0) > 0);
    if (!withGoal.length) return null;

    const riskCount = withGoal.filter((r) => r.badge?.label === "Risco" || r.badge?.label === "Não bate").length;

    if (riskCount === 0) return { label: "Saúde do mês: ótima", className: "bg-green-500 text-white" };
    if (riskCount === 1) return { label: "Saúde do mês: atenção", className: "bg-yellow-500 text-white" };
    return { label: "Saúde do mês: crítica", className: "bg-red-500 text-white" };
  }, [rows]);

  const isLoading = goalsLoading || monthly.loading || daily.loading;

  return (
    <Card className="glass-card">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Metas & Pacing (SaaS)
          </CardTitle>

          <p className="text-xs text-muted-foreground">
            MTD + projeção fim do mês • média (3M) + top (6M) • confiança: {pacing.confidenceLabel}
          </p>

          {clientGoals ? (
            <p className="text-[11px] text-muted-foreground mt-1">Usando metas do cliente.</p>
          ) : globalGoals ? (
            <p className="text-[11px] text-muted-foreground mt-1">Sem metas do cliente — usando meta geral (fallback).</p>
          ) : (
            <p className="text-[11px] text-muted-foreground mt-1">Sem metas definidas — clique em “Editar metas”.</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {overall && (
            <Badge className={`text-xs ${overall.className}`}>
              <Sparkles className="h-3.5 w-3.5 mr-1" />
              {overall.label}
            </Badge>
          )}

          <Button variant="outline" onClick={() => setOpenEdit(true)}>
            <Target className="h-4 w-4 mr-2" />
            Editar metas
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {isLoading && <div className="text-sm text-muted-foreground">Carregando...</div>}

        {!isLoading &&
          rows.map((it, idx) => (
            <div key={idx} className="glass-card p-3 space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="text-sm font-medium text-foreground">{it.label}</span>

                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-foreground">{fmtCompact(it.current, it.unit)}</span>
                    <it.Icon className={`h-3 w-3 ${it.deltaColor}`} />
                  </div>

                  <div className="text-xs text-muted-foreground">
                    Projeção fim do mês:{" "}
                    <span className="text-foreground font-medium">
                      {fmtCompact(it.projected, it.unit)}
                    </span>
                    {it.goal && it.goal > 0 ? (
                      <>
                        {" "}
                        • Meta: <span className="text-foreground font-medium">{fmtCompact(it.goal, it.unit)}</span>
                      </>
                    ) : null}
                  </div>
                </div>

                {it.badge ? <Badge className={`text-xs ${it.badge.className}`}>{it.badge.label}</Badge> : null}
              </div>

              <div className="space-y-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">vs. Média (3M)</span>
                    <span className={it.deltaColor}>
                      {it.vsAvg >= 0 ? "+" : ""}
                      {it.vsAvg.toFixed(1)}%
                    </span>
                  </div>

                  <Progress value={it.prog} className="h-1.5" />
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground block">Média (3M)</span>
                    <span className="font-medium text-foreground">{fmtCompact(it.avg, it.unit)}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground block">Top (6M)</span>
                    <span className="font-medium text-primary">{fmtCompact(it.top, it.unit)}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground block">Hoje</span>
                    <span className="font-medium text-foreground">
                      {pacing.dayOfMonth}/{pacing.daysInMonth}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
                {/* ✅ Sugestões reais (SaaS++) */}
        {!isLoading && (
          <div className="glass-card p-3 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium text-foreground flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                Sugestões baseadas nos seus dados
              </div>

              <Badge variant="outline" className="text-[11px]">
                Mês atual • {pacing.confidenceLabel} confiança
              </Badge>
            </div>

            {suggestions.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Defina metas para gerar recomendações automáticas.
              </p>
            ) : (
              <div className="space-y-2">
                {suggestions.map((s, i) => (
                  <div key={i} className="text-xs text-muted-foreground">
                    <span className="text-foreground font-medium">{s.title}:</span>{" "}
                    <span>{s.detail}</span>
                  </div>
                ))}
              </div>
            )}

            {/* ✅ Formatos recomendados do mês (reais) */}
            <div className="pt-2 border-t border-border/50 space-y-2">
              <div className="text-xs text-muted-foreground">
                <span className="text-foreground font-medium">Formatos do mês (dados reais):</span>{" "}
                melhor ER e melhor Reach.
              </div>

              <div className="flex flex-wrap gap-2">
                {(topFormats.bestER || []).map((f, idx) => (
                  <Badge key={`er-${idx}`} className="bg-primary text-white text-[11px]">
                    ER: {f.label} • {f.engagementRate.toFixed(1)}%
                  </Badge>
                ))}
                {(topFormats.bestReach || []).map((f, idx) => (
                  <Badge key={`r-${idx}`} variant="secondary" className="text-[11px]">
                    Reach: {f.label} • {f.reach.toLocaleString()}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-border/50 text-xs text-muted-foreground space-y-1">
          <p>
            Como ler: usamos seu MTD real (dia-a-dia) e projetamos pelo ritmo atual. Quanto mais perto do fim do mês,
            maior a confiança.
          </p>
          <p>
            Se estiver em “Risco”, a ação mais rápida geralmente é aumentar volume (posts) + repetir formatos com melhor ER.
          </p>
        </div>

        <EditGoalsDialog
          open={openEdit}
          onOpenChange={setOpenEdit}
          scope="client"
          clientId={clientId}
          period={periodKey}
          initialGlobal={globalGoals}
          initialClient={clientGoals}
          onSaved={async () => {
            await fetchGoals();
            await monthly.refetch();
            await daily.refetch();
          }}
        />
      </CardContent>
    </Card>
  );
}
