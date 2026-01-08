import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Users, Calendar, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { MetricCard } from "@/components/dashboard/MetricCard";
import { ClientSelector } from "@/components/dashboard/ClientSelector";
import { MetricsChart } from "@/components/dashboard/MetricsChart";
import { QuickActions } from "@/components/dashboard/QuickActions";
import { RecentActivities } from "@/components/dashboard/RecentActivities";
import { MetricSummaryDialog } from "@/components/dashboard/MetricSummaryDialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDashboardData } from "@/hooks/useDashboardData";
import { FormatEngagement } from "@/components/insights/FormatEngagement";
import { supabase } from "@/integrations/supabase/client";
import { GoalsProgress } from "@/components/business/GoalsProgress";


type Mode = "daily" | "monthly" | "total";
type ChartMode = "daily" | "monthly";

const Index = () => {
  const { user, userProfile, loading } = useAuth();
  const navigate = useNavigate();

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("monthly");
  const [showSummary, setShowSummary] = useState(false);

  // redireciona se não logado
  useEffect(() => {
    if (!loading && !user) navigate("/auth");
  }, [user, loading, navigate]);

  /**
   * ✅ O gráfico sempre usa eixo por dia ou por mês.
   * - daily -> daily
   * - monthly -> monthly
   * - total -> monthly (mas os DADOS do total são cumulativos no hook)
   */
  const chartMode: ChartMode = useMemo(() => {
    return mode === "daily" ? "daily" : "monthly";
  }, [mode]);

  /**
   * ✅ UM ÚNICO HOOK:
   * - Se mode="total", o hook deve devolver chartData CUMULATIVO por mês
   * - Se mode="monthly", chartData por mês
   * - Se mode="daily", chartData por dia
   *
   * ✅ Agora também retorna `formatEngagement` (Formato x Engajamento)
   */
  const {
    metrics,
    changes,
    chartData,
    formatEngagement,
    loading: dataLoading,
    refetch,
  } = useDashboardData(selectedClientId, mode);

  const refetchAll = useCallback(async () => {
    await refetch();
  }, [refetch]);

  // seu MetricCard aceita change?: number, então não pode mandar null
  const safeChange = (v: number | null | undefined) =>
    typeof v === "number" ? v : undefined;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <LoadingSpinner size="lg" className="mx-auto text-primary" />
          <p className="text-muted-foreground">Loading Aurora...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const periodLabel =
    mode === "daily"
      ? "Hoje"
      : mode === "monthly"
      ? "Este mês (MTD)"
      : "Acumulado (lifetime)";

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-8 min-h-screen">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-aurora">Bem-vindo ao Aurora</h1>
            <p className="text-muted-foreground">
              {userProfile?.role === "admin"
                ? "Gerencie seus clientes e campanhas"
                : "Acompanhe seu desempenho nas redes sociais"}
            </p>
          </div>

          <div className="flex items-center gap-4">
            <ClientSelector
              selectedClientId={selectedClientId}
              onClientChange={setSelectedClientId}
            />

            <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="daily">Diário</TabsTrigger>
                <TabsTrigger value="monthly">Mensal</TabsTrigger>
                <TabsTrigger value="total">Total</TabsTrigger>
              </TabsList>
            </Tabs>

            <Button
              variant="outline"
              onClick={async () => {
                console.log("[SYNC] clicked");
                try {
                  const res = await supabase.functions.invoke("instagram-sync-all", {
                    body: { days: 800 },
                  });

                  console.log("[SYNC] invoke result:", res);

                  if (res.error) {
                    console.error("[SYNC] error:", res.error);
                    alert("Erro no sync: " + (res.error.message || JSON.stringify(res.error)));
                    return;
                  }

                  alert("Sync OK! " + JSON.stringify(res.data));
                  await refetchAll();
                } catch (e: any) {
                  console.error("[SYNC] catch:", e);
                  alert("Catch no sync: " + (e?.message || String(e)));
                }
              }}
            >
              Sincronizar Instagram
            </Button>

            {/* ✅ Resumo agora é geral, então SEMPRE disponível */}
            <Button className="btn-aurora" onClick={() => setShowSummary(true)}>
              Ver Resumo
            </Button>
          </div>
        </div>

        {/* Loading do data (opcional) */}
        {dataLoading && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoadingSpinner size="sm" />
            <span>Carregando dados...</span>
          </div>
        )}

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <MetricCard
            title="Alcance Total"
            value={metrics.totalReach}
            change={safeChange(changes.totalReachPct)}
            icon={Eye}
            description={periodLabel}
          />

          <MetricCard
            title="Taxa de Engajamento"
            value={`${metrics.engagementRate}%`}
            change={safeChange(changes.engagementRatePct)}
            icon={TrendingUp}
            description={periodLabel}
          />

          <MetricCard
            title="Posts Publicados"
            value={metrics.postsPublished}
            change={safeChange(changes.postsPublishedPct)}
            icon={Calendar}
            description={periodLabel}
          />

          <MetricCard
            title="Posts Salvos"
            value={metrics.savedPosts}
            change={safeChange(changes.savedPostsPct)}
            icon={Users}
            description={periodLabel}
          />
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <MetricsChart
            data={chartData}
            type="line"
            title="Tendências de Alcance"
            dataKey="reach"
            color="hsl(var(--primary))"
            viewMode={chartMode}
          />

          <MetricsChart
            data={chartData}
            type="bar"
            title="Taxa de Engajamento"
            dataKey="engagement_rate"
            color="hsl(var(--primary))"
            viewMode={chartMode}
          />
        </div>

        {/* Content Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormatEngagement clientId={selectedClientId} mode={mode} />
            <GoalsProgress
              clientId={selectedClientId} // null = All Clients
              mode={mode}
              metrics={{
                totalReach: metrics.totalReach,
                engagementRate: metrics.engagementRate,
                postsPublished: metrics.postsPublished,
                savedPosts: metrics.savedPosts,
              }}
              onSaved={refetchAll}
            />
          </div>

        {/* Action Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <QuickActions selectedClientId={selectedClientId} />
          <RecentActivities selectedClientId={selectedClientId} />
        </div>

        {/* Welcome Message */}
        <div className="glass-card p-8 text-center space-y-4">
          <h2 className="text-2xl font-bold text-foreground">
            🎉 Aurora Agency Suite está Ativo!
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Seu dashboard completo de marketing está pronto. A estrutura do banco de dados foi
            configurada com acesso baseado em função, e agora você pode começar a construir os
            recursos restantes como gerenciamento de clientes, calendário de conteúdo, assistente
            de IA e muito mais!
          </p>
          <div className="flex flex-wrap justify-center gap-2 text-sm text-muted-foreground">
            <span>✅ Autenticação</span>
            <span>✅ Configuração do Banco</span>
            <span>✅ Acesso por Função</span>
            <span>✅ Sistema de Design Aurora</span>
          </div>
        </div>
      </div>

      {/* ✅ Metric Summary Dialog (geral) */}
      <MetricSummaryDialog
        open={showSummary}
        onOpenChange={setShowSummary}
        mode={mode}
        selectedClientId={selectedClientId}
        metrics={metrics}
        changes={changes}
        chartData={chartData}
        formatEngagement={formatEngagement}
      />
    </DashboardLayout>
  );
};

export default Index;
