import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Lightbulb, Copy, Calendar, Users, Video, Image, Grid3X3 } from 'lucide-react';

interface ContentOpportunity {
  id: string;
  category: string;
  idea_title: string;
  idea_description: string;
  format_type: string;
  platform_recommendation: string;
  target_audience: string;
  created_at: string;
}

interface PostAnalysis {
  what_worked: string;
  what_failed: string;
  improvement_suggestion: string;
  platform: string;
  metrics_snapshot: any;
}

interface ContentOpportunitiesProps {
  clientId: string | null;
  tone?: string;
  clientCategory?: string;
}

const ContentOpportunities = ({ clientId, tone = 'professional', clientCategory }: ContentOpportunitiesProps) => {
  const [opportunities, setOpportunities] = useState<ContentOpportunity[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (clientId) {
      fetchOpportunities();
    }
  }, [clientId, tone, clientCategory]);

  const generateIntelligentOpportunities = (analyses: PostAnalysis[], category?: string) => {
    const opportunities: ContentOpportunity[] = [];
    
    // Analyze performance patterns
    const highPerformers = analyses.filter(a => a.metrics_snapshot?.engagement_rate > 6);
    const lowPerformers = analyses.filter(a => a.metrics_snapshot?.engagement_rate < 3);
    const avgEngagement = analyses.reduce((sum, a) => sum + (a.metrics_snapshot?.engagement_rate || 0), 0) / analyses.length;
    
    // Extract what worked and what didn't
    const successPatterns = highPerformers.map(a => a.what_worked?.toLowerCase() || '').join(' ');
    const failurePatterns = lowPerformers.map(a => a.what_failed?.toLowerCase() || '').join(' ');
    
    // 1. Amplify what's working well
    if (successPatterns.includes('reel') || successPatterns.includes('vídeo')) {
      opportunities.push({
        id: `amplify-video-${Date.now()}`,
        category: category || 'geral',
        idea_title: tone === 'playful' 
          ? `🎬 Série "7 Dias de [${category || 'Conteúdo'}]" em Reels` 
          : `Série Semanal: Especialista em ${category || 'Conteúdo'}`,
        idea_description: `Seus vídeos têm excelente performance (${avgEngagement.toFixed(1)}% engajamento médio). ${
          tone === 'educational' 
            ? 'Crie uma série educativa diária com dicas práticas e tutoriais rápidos.'
            : tone === 'playful'
            ? 'Que tal uma série super divertida mostrando seu dia a dia e bastidores? Seus seguidores amam seus vídeos!'
            : 'Desenvolva uma série de vídeos profissionais explorando diferentes aspectos do seu expertise.'
        }`,
        format_type: 'reel',
        platform_recommendation: getBestPerformingPlatform(analyses),
        target_audience: getTargetAudience(category),
        created_at: new Date().toISOString()
      });
    }

    // 2. Fix what's failing
    if (failurePatterns.includes('cta') || failurePatterns.includes('legenda') || failurePatterns.includes('engajamento')) {
      opportunities.push({
        id: `fix-engagement-${Date.now()}`,
        category: category || 'geral',
        idea_title: tone === 'playful'
          ? "🎯 Carrossel 'Pergunta & Resposta' Interativo"
          : "Carrossel Estratégico com CTAs Diretos",
        idea_description: `Detectamos baixo engajamento em alguns posts devido a CTAs fracos. ${
          tone === 'educational'
            ? 'Crie carrosséis educativos que terminam com perguntas específicas e instruções claras para ação.'
            : tone === 'playful' 
            ? 'Bora criar carrosséis que fazem a galera interagir! Termine sempre com uma pergunta provocativa ou desafio!'
            : 'Desenvolva carrosséis com CTAs estratégicos que direcionem especificamente o que você quer que o público faça.'
        }`,
        format_type: 'carousel',
        platform_recommendation: getBestPerformingPlatform(analyses),
        target_audience: getTargetAudience(category),
        created_at: new Date().toISOString()
      });
    }

    // 3. Explore underutilized formats
    const usedFormats: ('carousel' | 'reel' | 'image')[] = [];
    
    analyses.forEach(a => {
      const worked = a.what_worked?.toLowerCase() || '';
      if (worked.includes('carrossel')) usedFormats.push('carousel');
      if (worked.includes('reel') || worked.includes('vídeo')) usedFormats.push('reel');
      if (worked.includes('foto') || worked.includes('imagem')) usedFormats.push('image');
    });

    const allFormats: ('carousel' | 'reel' | 'image')[] = ['carousel', 'reel', 'image'];
    const unexplored = allFormats.filter(format => !usedFormats.includes(format));

    if (unexplored.length > 0) {
      const newFormat = unexplored[0];
      opportunities.push({
        id: `explore-format-${newFormat}-${Date.now()}`,
        category: category || 'geral',
        idea_title: getFormatOpportunityTitle(newFormat, category, tone),
        idea_description: getFormatOpportunityDescription(newFormat, category, tone),
        format_type: newFormat,
        platform_recommendation: 'Instagram',
        target_audience: getTargetAudience(category),
        created_at: new Date().toISOString()
      });
    }

    // 4. Category-specific opportunities based on market trends
    if (category) {
      const trendingOpportunity = generateTrendingOpportunity(category, tone);
      if (trendingOpportunity) opportunities.push(trendingOpportunity);
    }

    // 5. Address timing issues if detected
    if (failurePatterns.includes('horário') || failurePatterns.includes('alcance baixo')) {
      opportunities.push({
        id: `timing-experiment-${Date.now()}`,
        category: category || 'geral',
        idea_title: "⏰ Experimento: Horários Prime Time",
        idea_description: `Identificamos problemas de timing em alguns posts. ${
          tone === 'educational'
            ? 'Vamos testar cientificamente os melhores horários para seu público, repostando conteúdo similar em diferentes horários.'
            : tone === 'playful'
            ? 'Que tal descobrir qual é o horário mágico do seu público? Vamos fazer uns testes divertidos!'
            : 'Conduza um teste estruturado de horários de postagem para otimizar o alcance orgânico.'
        }`,
        format_type: 'video',
        platform_recommendation: getMostUsedPlatform(analyses),
        target_audience: getTargetAudience(category),
        created_at: new Date().toISOString()
      });
    }

    return opportunities.slice(0, 4); // Limit to 4 most relevant opportunities
  };

  const getBestPerformingPlatform = (analyses: PostAnalysis[]): string => {
    const platformPerformance = analyses.reduce((acc, analysis) => {
      const platform = analysis.platform;
      const engagement = analysis.metrics_snapshot?.engagement_rate || 0;
      if (!acc[platform]) acc[platform] = [];
      acc[platform].push(engagement);
      return acc;
    }, {} as Record<string, number[]>);
    
    let bestPlatform = 'Instagram';
    let bestAvg = 0;
    
    Object.entries(platformPerformance).forEach(([platform, engagements]) => {
      const avg = engagements.reduce((sum, eng) => sum + eng, 0) / engagements.length;
      if (avg > bestAvg) {
        bestAvg = avg;
        bestPlatform = platform;
      }
    });
    
    return bestPlatform;
  };

  const getFormatOpportunityTitle = (format: string, category?: string, tone?: string): string => {
    const titles: Record<string, Record<string, string>> = {
      carousel: {
        playful: `📱 Carrossel Viral: "${category || 'Dicas'} em Slides"`,
        educational: `Tutorial em Carrossel: Guia Completo de ${category || 'Conteúdo'}`,
        professional: `Carrossel Estratégico: ${category || 'Insights'} Profissionais`
      },
      reel: {
        playful: `🎬 Reel Trends: ${category || 'Conteúdo'} + Diversão`,
        educational: `Reel Tutorial: ${category || 'Dicas'} em 30 Segundos`,
        professional: `Reel Técnico: Demonstração ${category || 'Profissional'}`
      },
      image: {
        playful: `📸 Feed Estético: ${category || 'Visual'} que Encanta`,
        educational: `Infográfico: ${category || 'Dados'} Visuais`,
        professional: `Post Estratégico: ${category || 'Conteúdo'} Visual`
      }
    };

    const formatTitles = titles[format];
    const toneKey = tone || 'professional';
    return formatTitles?.[toneKey] || `Novo Formato: ${format}`;
  };

  const getFormatOpportunityDescription = (format: string, category?: string, tone?: string): string => {
    const descriptions: Record<string, string> = {
      carousel: `Você ainda não explorou carrosséis! ${
        tone === 'educational' 
          ? 'Este formato é perfeito para tutoriais passo-a-passo e conteúdo educativo detalhado.'
          : tone === 'playful'
          ? 'Carrosséis são super engajantes - perfeitos para contar histórias divertidas e criar suspense!'
          : 'Carrosséis geram alto engajamento e são ideais para conteúdo informativo estruturado.'
      }`,
      reel: `Reels são trending agora! ${
        tone === 'educational'
          ? 'Use este formato para micro-tutoriais e dicas rápidas que agregam valor.'
          : tone === 'playful'
          ? 'Perfeito para trends, danças, e conteúdo super divertido que viraliza fácil!'
          : 'Formato com maior alcance orgânico atualmente. Ideal para demonstrações rápidas.'
      }`,
      image: `Posts estáticos ainda funcionam! ${
        tone === 'educational'
          ? 'Ideal para infográficos, citações e conteúdo que pessoas salvam para consultar depois.'
          : tone === 'playful'
          ? 'Fotos lindas e inspiradoras que param o scroll! Visual é tudo!'
          : 'Excelente para branding e conteúdo que precisa ser lido com atenção.'
      }`
    };

    return descriptions[format] || `Explore este novo formato: ${format}`;
  };
  
  const generateTrendingOpportunity = (category: string, tone: string): ContentOpportunity | null => {
    const trendingIdeas = {
      beauty: {
        playful: {
          title: "💄 'Get Ready With Me' Trend Challenge",
          description: "Participe do trend GRWM mas com um twist único do seu estilo! Mostre sua rotina com produtos que realmente usa."
        },
        educational: {
          title: "Tutorial: Skincare Rotina Noturna",
          description: "Crie um guia completo da rotina noturna ideal, explicando cada produto e sua função na pele."
        },
        professional: {
          title: "Análise de Tendências em Skincare 2024",
          description: "Apresente as principais tendências em cuidados com a pele, baseado em estudos e sua experiência profissional."
        }
      },
      fitness: {
        playful: {
          title: "🏃‍♀️ Desafio '30 Dias de Movimento'",
          description: "Lance um desafio divertido de 30 dias com exercícios diferentes. Engaje sua comunidade a participar!"
        },
        educational: {
          title: "Série: Exercícios para Iniciantes",
          description: "Crie uma série educativa com exercícios básicos, explicando execução correta e benefícios de cada movimento."
        },
        professional: {
          title: "Programa de Treino Personalizado",
          description: "Desenvolva conteúdo sobre como criar treinos personalizados, mostrando sua expertise como profissional."
        }
      }
    };
    
    const categoryIdeas = trendingIdeas[category as keyof typeof trendingIdeas];
    if (!categoryIdeas) return null;
    
    const idea = categoryIdeas[tone as keyof typeof categoryIdeas];
    if (!idea) return null;
    
    return {
      id: `trending-${category}-${tone}-${Date.now()}`,
      category,
      idea_title: idea.title,
      idea_description: idea.description,
      format_type: 'video',
      platform_recommendation: 'Instagram',
      target_audience: getTargetAudience(category),
      created_at: new Date().toISOString()
    };
  };
  
  const getBestPlatform = (analyses: PostAnalysis[]): string => {
    const platformPerformance = analyses.reduce((acc, analysis) => {
      const platform = analysis.platform;
      const engagement = analysis.metrics_snapshot?.engagement_rate || 0;
      if (!acc[platform]) acc[platform] = [];
      acc[platform].push(engagement);
      return acc;
    }, {} as Record<string, number[]>);
    
    let bestPlatform = 'Instagram';
    let bestAvg = 0;
    
    Object.entries(platformPerformance).forEach(([platform, engagements]) => {
      const avg = engagements.reduce((sum, eng) => sum + eng, 0) / engagements.length;
      if (avg > bestAvg) {
        bestAvg = avg;
        bestPlatform = platform;
      }
    });
    
    return bestPlatform;
  };
  
  const getMostUsedPlatform = (analyses: PostAnalysis[]): string => {
    const platformCount = analyses.reduce((acc, analysis) => {
      acc[analysis.platform] = (acc[analysis.platform] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return Object.keys(platformCount).reduce((a, b) => 
      platformCount[a] > platformCount[b] ? a : b
    ) || 'Instagram';
  };
  
  const getTargetAudience = (category?: string): string => {
    const audiences = {
      beauty: 'Mulheres 18-35, interessadas em beleza e autocuidado',
      fitness: 'Pessoas 20-40, focadas em saúde e bem-estar',
      fashion: 'Jovens adultos 18-35, interessados em moda e tendências',
      tech: 'Profissionais 25-45, interessados em tecnologia e inovação',
      food: 'Adultos 25-50, apaixonados por gastronomia'
    };
    
    return audiences[category as keyof typeof audiences] || 'Público geral interessado no seu conteúdo';
  };

  const fetchOpportunities = async () => {
    if (!clientId) return;
    
    setLoading(true);
    
    try {
      // Fetch client category from database
      const { data: clientData, error: clientError } = await supabase
        .from('clients')
        .select('category')
        .eq('id', clientId)
        .single();

      if (clientError) {
        console.error('Error fetching client data:', clientError);
      }

      const actualClientCategory = clientData?.category || clientCategory;

      // Fetch post analyses to generate dynamic opportunities
      const { data: analysisData, error: analysisError } = await supabase
        .from('post_performance_ai_analysis')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false })
        .limit(10);

      if (analysisError) {
        console.error('Error fetching post analyses:', analysisError);
      }

      // Generate intelligent opportunities based on analysis
      if (analysisData && analysisData.length > 0) {
        const intelligentOpportunities = generateIntelligentOpportunities(analysisData, actualClientCategory);
        setOpportunities(intelligentOpportunities);
      } else {
        // No diagnostic data available
        setOpportunities([]);
      }
    } catch (error) {
      console.error('Error in fetchOpportunities:', error);
      setOpportunities([]);
    }
    
    setLoading(false);
  };
  
  const generateFallbackOpportunities = (): ContentOpportunity[] => {
    if (!clientCategory) return [];
    
    return [
      {
        id: `fallback-${clientCategory}-1`,
        category: clientCategory,
        idea_title: tone === 'playful' ? `🚀 Trend Alert ${clientCategory}!` : `Conteúdo Estratégico ${clientCategory}`,
        idea_description: `Explore as últimas tendências em ${clientCategory} com um formato que conecta com sua audiência.`,
        format_type: 'video',
        platform_recommendation: 'Instagram',
        target_audience: getTargetAudience(clientCategory),
        created_at: new Date().toISOString()
      }
    ];
  };

  const copyToClipboard = (content: string) => {
    const fullContent = `${content}`;
    navigator.clipboard.writeText(fullContent);
    toast({
      title: "Copiado!",
      description: "Ideia de conteúdo copiada para a área de transferência",
    });
  };

  const getFormatIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'video':
      case 'reel':
        return Video;
      case 'carousel':
        return Grid3X3;
      case 'image':
      case 'photo':
        return Image;
      default:
        return Video;
    }
  };

  const getPlatformBadgeColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram':
        return 'bg-pink-100 text-pink-800 dark:bg-pink-900 dark:text-pink-200';
      case 'tiktok':
        return 'bg-black text-white dark:bg-gray-800';
      case 'youtube':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
    }
  };

  if (!clientId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Lightbulb className="w-5 h-5 text-primary" />
            <span>Oportunidades de Conteúdo</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            Selecione um cliente para ver ideias de conteúdo geradas por IA
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          <span>Oportunidades de Conteúdo</span>
          <Badge variant="secondary" className="ml-auto">
            IA Gerado
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="p-4 border rounded-lg animate-pulse">
                <div className="flex justify-between items-start mb-3">
                  <div className="h-5 bg-muted rounded w-2/3"></div>
                  <div className="h-4 bg-muted rounded w-16"></div>
                </div>
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-4 bg-muted rounded mb-4 w-3/4"></div>
                <div className="flex gap-2">
                  <div className="h-8 bg-muted rounded flex-1"></div>
                  <div className="h-8 bg-muted rounded w-20"></div>
                </div>
              </div>
            ))}
          </div>
        ) : opportunities.length === 0 ? (
          <div className="text-center py-8">
            <Lightbulb className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-2 font-medium">
              Nenhum dado de diagnóstico disponível ainda para este cliente
            </p>
            <p className="text-sm text-muted-foreground">
              Execute alguns diagnósticos de posts primeiro para gerar oportunidades de conteúdo baseadas em performance real.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {opportunities.map((opportunity) => {
              const FormatIcon = getFormatIcon(opportunity.format_type);
              return (
                <div
                  key={opportunity.id}
                  className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-medium text-sm">
                      {opportunity.idea_title}
                    </h4>
                    <Badge 
                      className={`text-xs ${getPlatformBadgeColor(opportunity.platform_recommendation)}`}
                    >
                      {opportunity.platform_recommendation}
                    </Badge>
                  </div>

                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                    {opportunity.idea_description}
                  </p>

                  <div className="flex items-center space-x-4 mb-4 text-xs text-muted-foreground">
                    <div className="flex items-center space-x-1">
                      <FormatIcon className="w-3 h-3" />
                      <span className="capitalize">{opportunity.format_type}</span>
                    </div>
                    {opportunity.target_audience && (
                      <div className="flex items-center space-x-1">
                        <Users className="w-3 h-3" />
                        <span className="truncate">{opportunity.target_audience}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(`${opportunity.idea_title}\n\n${opportunity.idea_description}`)}
                      className="flex-1"
                    >
                      <Copy className="w-3 h-3 mr-1" />
                      Copiar
                    </Button>
                    <Button
                      size="sm"
                      className="flex-shrink-0"
                    >
                      <Calendar className="w-3 h-3 mr-1" />
                      Planejar
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ContentOpportunities;