import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { TrendingUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { ClientSelector } from '@/components/dashboard/ClientSelector';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { TrendingHashtags } from '@/components/trends/TrendingHashtags';
import { ViralSounds } from '@/components/trends/ViralSounds';
import { TopHashtags } from '@/components/insights/TopHashtags';
import { BestTimes } from '@/components/insights/BestTimes';
import { useToast } from '@/hooks/use-toast';
import { Button } from "@/components/ui/button";

interface TrendingHashtag {
  id: string;
  name: string;
  platform: string;
  total_posts: number;
  growth_percentage: number;
  date_updated: string;
}

interface ViralSound {
  id: string;
  name: string;
  artist_or_source: string;
  duration_seconds: number;
  total_uses: number;
  growth_percentage: number;
  date_updated: string;
}

export default function TrendsAI() {
  const [scanning, setScanning] = useState(false);
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientCategory, setClientCategory] = useState<string | null>(null);
  const [trendingHashtags, setTrendingHashtags] = useState<TrendingHashtag[]>([]);
  const [viralSounds, setViralSounds] = useState<ViralSound[]>([]);
  const [loading, setLoading] = useState(true);

  // ✅ workaround de tipagem: tabelas novas não estão no Database type ainda
  const sb = supabase as any;

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClientId]);

  const runClientTrendsScan = async () => {
    try {
      if (!clientCategory) {
        toast({
          title: "Defina uma categoria",
          description: "Selecione um cliente com categoria definida para atualizar tendências.",
          variant: "destructive",
        });
        return;
      }

      setScanning(true);

      const { data, error } = await supabase.functions.invoke("scan-niche-trends", {
        body: {
          scope: "client",
          category: clientCategory,
          client_id: selectedClientId && selectedClientId !== "all" ? selectedClientId : undefined,
          granularity: "month",
        },
      });

      if (error) throw error;
      if (!data?.ok) throw new Error(data?.error ?? "Falha ao executar scan.");

      toast({
        title: "Tendências atualizadas",
        description: "Scan concluído com sucesso.",
      });

      await fetchData();
    } catch (e: any) {
      console.error("scan-niche-trends error:", e);
      toast({
        title: "Erro ao atualizar tendências",
        description: e?.message ?? "Falha no scan.",
        variant: "destructive",
      });
    } finally {
      setScanning(false);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      // 1) categoria do cliente
      let category: string | null = null;
      if (selectedClientId && selectedClientId !== 'all') {
        const { data: clientData, error: clientErr } = await supabase
          .from('clients')
          .select('category')
          .eq('id', selectedClientId)
          .single();

        if (clientErr) throw clientErr;

        if (clientData) {
          category = String(clientData.category);
          setClientCategory(category);
        } else {
          setClientCategory(null);
        }
      } else {
        setClientCategory(null);
      }

      // 2) HASHTAGS: ler dos rollups (scope=client)
      if (category) {
        // pega o último bucket disponível (mês)
        let latestBucket: string | null = null;

        {
          let q = sb
            .from("trend_hashtag_rollups")
            .select("bucket_date")
            .eq("scope", "client")
            .eq("granularity", "month")
            .eq("category", category)
            .order("bucket_date", { ascending: false })
            .limit(1);

          if (selectedClientId && selectedClientId !== "all") {
            q = q.eq("client_id", selectedClientId);
          }

          const { data, error } = await q;
          if (error) throw error;

          latestBucket = data?.[0]?.bucket_date ?? null;
        }

        if (latestBucket) {
          let q2 = sb
            .from("trend_hashtag_rollups")
            .select("id, hashtag, posts_count, growth_percentage, updated_at")
            .eq("scope", "client")
            .eq("granularity", "month")
            .eq("category", category)
            .eq("bucket_date", latestBucket)
            .order("posts_count", { ascending: false })
            .limit(20);

          if (selectedClientId && selectedClientId !== "all") {
            q2 = q2.eq("client_id", selectedClientId);
          }

          const { data: rollups, error: rollErr } = await q2;
          if (rollErr) throw rollErr;

          const mapped: TrendingHashtag[] = (rollups ?? []).map((r: any) => ({
            id: String(r.id),
            name: String(r.hashtag),
            platform: "instagram",
            total_posts: Number(r.posts_count ?? 0),
            growth_percentage: Number(r.growth_percentage ?? 0),
            date_updated: String(r.updated_at ?? latestBucket),
          }));

          setTrendingHashtags(mapped);
        } else {
          setTrendingHashtags([]);
        }
      } else {
        setTrendingHashtags([]);
      }

      // 3) Sons: mantemos como está por enquanto (sua base está 0)
      const { data: soundsData } = await supabase
        .from('viral_sounds')
        .select('*')
        .order('total_uses', { ascending: false })
        .limit(10);

      if (soundsData) setViralSounds(soundsData);

    } catch (error) {
      console.error('Error fetching data:', error);
      toast({
        title: 'Erro',
        description: 'Falha ao carregar dados de tendências. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading && trendingHashtags.length === 0) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner />
        </div>
      </DashboardLayout>
    );
  }

  const disableUpdate = scanning || !clientCategory;

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-8 min-h-screen">
        {/* Header */}
        <div className="flex flex-col space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center space-x-3">
                <TrendingUp className="w-8 h-8 text-primary" />
                <div>
                  <h1 className="text-3xl font-bold text-foreground">Tendências & Descobertas</h1>
                  {clientCategory && (
                    <p className="text-sm text-muted-foreground">
                      Categoria: <span className="font-medium text-foreground">{clientCategory}</span>
                    </p>
                  )}
                </div>
              </div>

              {!clientCategory && (
                <p className="text-muted-foreground mt-2">
                  Selecione um cliente com categoria definida para ver tendências do próprio perfil (scope=client).
                </p>
              )}
            </div>

            <Button onClick={runClientTrendsScan} disabled={disableUpdate}>
              {scanning ? "Atualizando..." : "Atualizar agora"}
            </Button>
          </div>
        </div>

        {/* Client Selector */}
        <div className="flex items-center space-x-4">
          <ClientSelector
            selectedClientId={selectedClientId}
            onClientChange={setSelectedClientId}
          />
        </div>

        {/* No Category Warning */}
        {selectedClientId && selectedClientId !== 'all' && !clientCategory && (
          <div className="p-4 border border-yellow-500/50 bg-yellow-500/10 rounded-lg">
            <p className="text-sm text-yellow-700 dark:text-yellow-300">
              ⚠️ Defina a categoria do cliente para ver tendências personalizadas.
            </p>
          </div>
        )}

        {/* Trends Content */}
        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <TrendingHashtags hashtags={trendingHashtags} loading={loading} />
            <ViralSounds sounds={viralSounds} loading={loading} />
          </div>

          <div className="grid gap-6 md:grid-cols-2 mt-6">
            <TopHashtags clientId={selectedClientId} />
            <BestTimes clientId={selectedClientId} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
