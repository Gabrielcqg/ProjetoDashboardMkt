import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { BarChart3, TrendingUp, TrendingDown, Eye, Heart, MessageCircle, MoreHorizontal } from 'lucide-react';

interface PostAnalysis {
  id: string;
  post_id: string;
  platform: string;
  metrics_snapshot: any;
  what_worked: string;
  what_failed: string;
  improvement_suggestion: string;
  created_at: string;
}

interface PostDiagnosticsProps {
  clientId: string | null;
  tone?: string;
  clientCategory?: string;
}

const PostDiagnostics = ({ clientId, tone = 'professional', clientCategory }: PostDiagnosticsProps) => {
  const [analyses, setAnalyses] = useState<PostAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedPost, setExpandedPost] = useState<string | null>(null);

  useEffect(() => {
    if (clientId) {
      fetchPostAnalyses();
    }
  }, [clientId]);

  // Mock data for demonstration
  const getMockAnalyses = () => {
    const baseAnalyses = [
      {
        id: 'mock-1',
        post_id: 'instagram-001',
        platform: 'Instagram',
        metrics_snapshot: {
          title: 'Post sobre tendências de beleza',
          views: 8200,
          likes: 620,
          comments: 45,
          engagement_rate: 7.8
        },
        what_worked: 'Uso de áudio em alta + gancho limpo nos primeiros 3 segundos',
        what_failed: 'Legenda muito genérica, faltou CTA',
        improvement_suggestion: 'Tente um formato carrossel na próxima vez com um CTA mais forte na primeira frase',
        created_at: new Date().toISOString()
      },
      {
        id: 'mock-2',
        post_id: 'tiktok-002',
        platform: 'TikTok',
        metrics_snapshot: {
          title: 'Tutorial rápido de skincare',
          views: 15300,
          likes: 1320,
          comments: 98,
          engagement_rate: 10.2
        },
        what_worked: 'Storytelling visual + retenção de audiência acima de 80%',
        what_failed: 'Postado em horário de baixo tráfego',
        improvement_suggestion: 'Reagende para dia de semana às 19h e teste uma nova thumbnail de capa',
        created_at: new Date().toISOString()
      }
    ];

    // Adjust content based on tone and category
    if (tone === 'playful') {
      baseAnalyses.forEach(analysis => {
        analysis.what_worked = '🎉 ' + analysis.what_worked;
        analysis.improvement_suggestion = '💡 ' + analysis.improvement_suggestion;
      });
    }

    return baseAnalyses;
  };

  const fetchPostAnalyses = async () => {
    if (!clientId) return;
    
    setLoading(true);
    
    // Try to fetch real data first
    const { data, error } = await supabase
      .from('post_performance_ai_analysis')
      .select('*')
      .eq('client_id', clientId)
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) {
      console.error('Error fetching post analyses:', error);
    }

    // If no real data or error, show mock data
    if (!data || data.length === 0) {
      setAnalyses(getMockAnalyses());
    } else {
      setAnalyses(data);
    }
    
    setLoading(false);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
    return num.toString();
  };

  const getEngagementColor = (rate: number) => {
    if (rate >= 5) return 'text-green-600';
    if (rate >= 2) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (!clientId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            <span>Diagnósticos de Posts</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            Selecione um cliente para ver análise de performance de posts
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <BarChart3 className="w-5 h-5 text-primary" />
          <span>Diagnósticos de Posts</span>
          <Badge variant="secondary" className="ml-auto">
            Últimos 5 Posts
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="p-4 border rounded-lg animate-pulse">
                <div className="flex justify-between items-start mb-3">
                  <div className="h-5 bg-muted rounded w-1/3"></div>
                  <div className="h-4 bg-muted rounded w-16"></div>
                </div>
                <div className="grid grid-cols-4 gap-4 mb-3">
                  <div className="h-8 bg-muted rounded"></div>
                  <div className="h-8 bg-muted rounded"></div>
                  <div className="h-8 bg-muted rounded"></div>
                  <div className="h-8 bg-muted rounded"></div>
                </div>
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : analyses.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            Nenhuma análise de post disponível para este cliente ainda
          </p>
        ) : (
          <div className="space-y-4">
            {analyses.map((analysis) => (
              <div
                key={analysis.id}
                className="p-4 border rounded-lg hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h4 className="font-medium">
                      {analysis.metrics_snapshot?.title || `Post #${analysis.post_id.slice(-6)}`}
                    </h4>
                    <Badge variant="outline" className="text-xs mt-1">
                      {analysis.platform}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setExpandedPost(
                      expandedPost === analysis.id ? null : analysis.id
                    )}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="text-center p-2 bg-muted rounded">
                    <Eye className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Visualizações</p>
                    <p className="font-medium">
                      {formatNumber(analysis.metrics_snapshot?.views || 0)}
                    </p>
                  </div>
                  <div className="text-center p-2 bg-muted rounded">
                    <Heart className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Curtidas</p>
                    <p className="font-medium">
                      {formatNumber(analysis.metrics_snapshot?.likes || 0)}
                    </p>
                  </div>
                  <div className="text-center p-2 bg-muted rounded">
                    <MessageCircle className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Comentários</p>
                    <p className="font-medium">
                      {formatNumber(analysis.metrics_snapshot?.comments || 0)}
                    </p>
                  </div>
                  <div className="text-center p-2 bg-muted rounded">
                    <TrendingUp className="w-4 h-4 mx-auto mb-1 text-muted-foreground" />
                    <p className="text-xs text-muted-foreground">Engajamento</p>
                    <p className={`font-medium ${getEngagementColor(analysis.metrics_snapshot?.engagement_rate || 0)}`}>
                      {(analysis.metrics_snapshot?.engagement_rate || 0).toFixed(1)}%
                    </p>
                  </div>
                </div>

                {/* Quick insights */}
                <div className="space-y-2">
                  <div className="flex items-start space-x-2">
                    <TrendingUp className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                    <p className="text-sm text-green-700 dark:text-green-400">
                      <span className="font-medium">✅ O que funcionou:</span> {analysis.what_worked}
                    </p>
                  </div>
                  
                  {expandedPost === analysis.id && (
                    <>
                      <div className="flex items-start space-x-2">
                        <TrendingDown className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-red-700 dark:text-red-400">
                          <span className="font-medium">❌ O que não funcionou:</span> {analysis.what_failed}
                        </p>
                      </div>
                      <div className="flex items-start space-x-2">
                        <BarChart3 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-blue-700 dark:text-blue-400">
                          <span className="font-medium">💡 Melhoria:</span> {analysis.improvement_suggestion}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PostDiagnostics;