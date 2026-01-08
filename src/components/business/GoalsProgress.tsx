import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { EditGoalsDialog } from "./EditGoalsDialog";

type PeriodMode = "daily" | "monthly" | "total";

type DashboardMetrics = {
  totalReach: number;
  engagementRate: number; // %
  postsPublished: number;
  savedPosts: number;
};

type ClientGoalsRow = {
  id?: string;
  user_id: string;
  client_id: string | null;
  period: string;
  reach_goal: number | null;
  engagement_rate_goal: number | null;
  posts_goal: number | null;
  saved_goal: number | null;
  created_at?: string;
  updated_at?: string;
};

function periodKeyFromMode(mode: PeriodMode) {
  // ✅ mesmo conceito do seu dashboard: metas “por modo”
  // daily  -> YYYY-MM-DD
  // monthly -> YYYY-MM
  // total  -> lifetime
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");

  if (mode === "daily") return "daily";
  if (mode === "monthly") return "monthly";
  return "total"; // em vez de lifetime
}

const clampPct = (v: number) => Math.max(0, Math.min(100, v));

const fmtK = (n: number) =>
  n >= 1000 ? `${(n / 1000).toFixed(1)}k` : `${Math.round(n).toLocaleString()}`;
const fmtPct = (n: number) => `${Number(n).toFixed(1)}%`;

export function GoalsProgress({
  clientId,
  mode,
  metrics,
  onSaved,
}: {
  clientId: string | null; // ✅ null = All Clients
  mode: PeriodMode;
  metrics: DashboardMetrics;
  onSaved?: () => Promise<void> | void;
}) {
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);

  // guardamos separado pra poder mostrar fallback corretamente
  const [globalGoals, setGlobalGoals] = useState<ClientGoalsRow | null>(null);
  const [clientGoals, setClientGoals] = useState<ClientGoalsRow | null>(null);

  const [openEdit, setOpenEdit] = useState(false);

  const periodKey = useMemo(() => periodKeyFromMode(mode), [mode]);

  const scopeLabel = clientId ? "Cliente" : "All Clients (Meta Geral)";
  const scope = clientId ? "client" : "global";

  const effectiveGoals: ClientGoalsRow | null = useMemo(() => {
    if (clientId) {
      // ✅ cliente tem prioridade; se não existir, usa global como fallback
      if (clientGoals) return clientGoals;
      if (globalGoals) return globalGoals;
      return null;
    }
    // ✅ All Clients usa APENAS meta global
    return globalGoals ?? null;
  }, [clientId, clientGoals, globalGoals]);

  const fetchGoals = async () => {
    if (!user?.id) return;

    setLoading(true);
    try {
      // 1) sempre busca a meta global
      const { data: g, error: gErr } = await supabase
        .from("client_goals")
        .select("*")
        .eq("user_id", user.id)
        .eq("period", periodKey)
        .is("client_id", null)
        .maybeSingle();

      if (gErr) throw gErr;
      setGlobalGoals((g as any) ?? null);

      // 2) se tem cliente, busca meta do cliente também
      if (clientId) {
        const { data: c, error: cErr } = await supabase
          .from("client_goals")
          .select("*")
          .eq("user_id", user.id)
          .eq("client_id", clientId)
          .eq("period", periodKey)
          .maybeSingle();

        if (cErr) throw cErr;
        setClientGoals((c as any) ?? null);
      } else {
        setClientGoals(null);
      }
    } catch (e) {
      console.error("[GoalsProgress] fetchGoals error:", e);
      setGlobalGoals(null);
      setClientGoals(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, clientId, periodKey]);

  const rows = useMemo(() => {
    const g = effectiveGoals;

    return [
      {
        key: "reach",
        label: "Alcance",
        actual: metrics.totalReach,
        goal: g?.reach_goal ?? null,
        fmt: fmtK,
      },
      {
        key: "er",
        label: "Taxa de Engajamento",
        actual: metrics.engagementRate,
        goal: g?.engagement_rate_goal ?? null,
        fmt: fmtPct,
      },
      {
        key: "posts",
        label: "Posts",
        actual: metrics.postsPublished,
        goal: g?.posts_goal ?? null,
        fmt: (n: number) => `${Math.round(n)}`,
      },
      {
        key: "saved",
        label: "Salvos",
        actual: metrics.savedPosts,
        goal: g?.saved_goal ?? null,
        fmt: (n: number) => `${Math.round(n).toLocaleString()}`,
      },
    ];
  }, [effectiveGoals, metrics]);

  const usingFallback =
    !!clientId && !clientGoals && !!globalGoals;

  return (
    <Card className="glass-card">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle className="text-lg font-medium text-foreground">
            Metas do Período
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Período: {periodKey} • Escopo: {scopeLabel}
          </p>

          {!!clientId && (
            <p className="text-[11px] text-muted-foreground mt-1">
              {clientGoals
                ? "Usando metas do cliente."
                : globalGoals
                ? "Sem metas do cliente — usando meta geral como fallback."
                : "Sem metas do cliente e sem meta geral."}
            </p>
          )}
        </div>

        <Button variant="outline" onClick={() => setOpenEdit(true)}>
          Editar metas
        </Button>
      </CardHeader>

      <CardContent className="space-y-4">
        {loading && (
          <div className="text-sm text-muted-foreground">Carregando metas...</div>
        )}

        {!loading && !effectiveGoals && (
          <div className="text-sm text-muted-foreground">
            {clientId
              ? "Nenhuma meta definida para este período. Você pode criar uma meta do cliente ou uma meta geral (All Clients)."
              : "Nenhuma meta geral definida para All Clients neste período. Clique em “Editar metas” para criar."}
          </div>
        )}

        {!loading &&
          rows.map((r) => {
            const hasGoal = typeof r.goal === "number" && r.goal > 0;
            const pct = hasGoal ? clampPct((r.actual / (r.goal as number)) * 100) : 0;

            return (
              <div key={r.key} className="glass-card p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-foreground">
                    {r.label}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {r.fmt(r.actual)} {hasGoal ? ` / ${r.fmt(r.goal as number)}` : " / —"}
                  </span>
                </div>

                <Progress value={hasGoal ? pct : 0} className="h-1.5" />

                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {hasGoal ? "Progresso" : "Defina uma meta para ver progresso"}
                  </span>
                  <span className="text-foreground">
                    {hasGoal ? `${pct.toFixed(0)}%` : "—"}
                  </span>
                </div>
              </div>
            );
          })}

        <EditGoalsDialog
          open={openEdit}
          onOpenChange={setOpenEdit}
          scope={scope} // ✅ "global" ou "client"
          clientId={clientId}
          period={periodKey}
          initialGlobal={globalGoals}
          initialClient={clientGoals}
          onSaved={async () => {
            await fetchGoals();
            await onSaved?.();
          }}
        />
      </CardContent>
    </Card>
  );
}
