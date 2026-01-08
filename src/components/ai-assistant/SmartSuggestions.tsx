import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';
import { Copy, CheckCircle, Lightbulb, Hash, Clock, TrendingUp } from 'lucide-react';

interface Suggestion {
  id: string;
  suggestion_type: string;
  content: string;
  generated_at: string;
}

interface PostAnalysis {
  what_worked: string;
  what_failed: string;
  improvement_suggestion: string;
  platform: string;
  metrics_snapshot: any;
}

interface SmartSuggestionsProps {
  clientId: string | null;
  tone?: string;
  clientCategory?: string;
}

const SmartSuggestions = ({ clientId, tone = 'professional', clientCategory }: SmartSuggestionsProps) => {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (clientId) {
      fetchSuggestions();
    }
  }, [clientId, tone, clientCategory]);

  const generateIntelligentSuggestions = (analyses: PostAnalysis[], category?: string) => {
    const suggestions: Suggestion[] = [];
    
    // Analyze performance patterns
    const highPerformers = analyses.filter(a => a.metrics_snapshot?.engagement_rate > 6);
    const lowPerformers = analyses.filter(a => a.metrics_snapshot?.engagement_rate < 3);
    const avgEngagement = analyses.reduce((sum, a) => sum + (a.metrics_snapshot?.engagement_rate || 0), 0) / analyses.length;
    
    // Extract successful patterns
    const successPatterns = highPerformers.map(a => a.what_worked?.toLowerCase() || '').join(' ');
    const failurePatterns = lowPerformers.map(a => a.what_failed?.toLowerCase() || '').join(' ');
    
    // Generate suggestions based on what actually worked
    if (successPatterns.includes('reel') || successPatterns.includes('vídeo')) {
      const reelSuggestion = tone === 'playful'
        ? `🎬 Seus Reels estão bombando! Média de ${avgEngagement.toFixed(1)}% de engajamento. Crie mais vídeos curtos com trending audios!`
        : tone === 'educational'
        ? `Seus vídeos têm ótima performance (${avgEngagement.toFixed(1)}% engajamento). Foque em tutoriais e conteúdo educativo em formato Reel.`
        : `Vídeos curtos são seu ponto forte. Continue investindo em Reels - performance atual: ${avgEngagement.toFixed(1)}% de engajamento.`;
      
      suggestions.push({
        id: `intelligent-reel-${Date.now()}`,
        suggestion_type: 'format',
        content: reelSuggestion,
        generated_at: new Date().toISOString()
      });
    }

    // Suggestions based on what failed
    if (failurePatterns.includes('cta') || failurePatterns.includes('legenda')) {
      const ctaSuggestion = tone === 'playful'
        ? "🎯 Suas legendas precisam de mais gás! Termine sempre com uma pergunta ou pedido de ação: 'Qual sua opinião?' ou 'Salva esse post!'"
        : tone === 'educational'
        ? "Suas legendas precisam de CTAs mais diretos. Termine com instruções claras: 'Salve este post para não esquecer' ou 'Compartilhe com quem precisa ver isso'."
        : "Melhore o engajamento com CTAs específicos no final das legendas. Instrua seu público sobre a ação desejada.";
      
      suggestions.push({
        id: `intelligent-cta-${Date.now()}`,
        suggestion_type: 'caption',
        content: ctaSuggestion,
        generated_at: new Date().toISOString()
      });
    }

    // Platform-specific suggestions
    const platformPerformance = analyses.reduce((acc, analysis) => {
      const platform = analysis.platform;
      const engagement = analysis.metrics_snapshot?.engagement_rate || 0;
      if (!acc[platform]) acc[platform] = [];
      acc[platform].push(engagement);
      return acc;
    }, {} as Record<string, number[]>);

    Object.entries(platformPerformance).forEach(([platform, engagements]) => {
      const avgPlatformEngagement = engagements.reduce((sum, eng) => sum + eng, 0) / engagements.length;
      if (avgPlatformEngagement > 5) {
        const platformSuggestion = `${platform} é sua plataforma mais forte (${avgPlatformEngagement.toFixed(1)}% engajamento médio). ${getplatformSpecificTip(platform, category, tone)}`;
        suggestions.push({
          id: `intelligent-platform-${platform}-${Date.now()}`,
          suggestion_type: 'platform',
          content: platformSuggestion,
          generated_at: new Date().toISOString()
        });
      }
    });

    // Category-specific improvements based on actual data
    if (category && suggestions.length < 3) {
      const categorySuggestion = getCategorySpecificSuggestion(category, analyses, tone);
      if (categorySuggestion) suggestions.push(categorySuggestion);
    }

    // Timing suggestions based on actual posting failures
    if (failurePatterns.includes('horário') || failurePatterns.includes('baixo alcance')) {
      const timingSuggestion = category === 'beauty' || category === 'fashion'
        ? `Seus posts estão sendo prejudicados pelo horário. Para ${category}, teste: 19h-21h (dias úteis) e 14h-16h (fins de semana).`
        : category === 'fitness'
        ? "Horários ruins estão limitando seu alcance. Para fitness, teste: 6h-8h (pré-treino) ou 18h-20h (pós-trabalho)."
        : "Problemas de timing detectados. Teste horários de pico: 12h-13h (almoço) e 19h-21h (noite).";
      
      suggestions.push({
        id: `intelligent-timing-${Date.now()}`,
        suggestion_type: 'timing',
        content: timingSuggestion,
        generated_at: new Date().toISOString()
      });
    }

    return suggestions.slice(0, 4); // Limit to 4 most relevant suggestions
  };

  const getplatformSpecificTip = (platform: string, category?: string, tone?: string): string => {
    const tips = {
      Instagram: category === 'beauty' 
        ? 'Continue focando em Reels com transformações e tutoriais rápidos.'
        : 'Aproveite Stories e Reels para aumentar ainda mais o alcance.',
      TikTok: 'Explore trending sounds e participe de challenges populares.',
      YouTube: 'Considere criar conteúdo mais longo explorando temas em profundidade.'
    };
    
    return tips[platform as keyof typeof tips] || 'Continue explorando este formato que funciona bem para você.';
  };

  const getCategorySpecificSuggestion = (category: string, analyses: PostAnalysis[], tone: string): Suggestion | null => {
    const categoryInsights = {
      beauty: {
        playful: "✨ Para beleza, aposte em antes/depois e 'get ready with me' - sua audiência ama transformações!",
        educational: "Crie tutoriais passo a passo de skincare ou makeup. Explique o 'porquê' por trás de cada produto.",
        professional: "Demonstre técnicas profissionais e resultados comprovados. Mostre sua expertise técnica."
      },
      fitness: {
        playful: "💪 Fitness + diversão = engajamento! Mostre exercícios com música animada e challenges divertidos.",
        educational: "Ensine a execução correta dos exercícios. Explique benefícios e cuidados de segurança.",
        professional: "Compartilhe planos de treino estruturados e conhecimento técnico sobre fisiologia."
      },
      tech: {
        playful: "🚀 Tech pode ser divertido! Mostre gadgets legais e tendências de forma descontraída.",
        educational: "Tutoriais práticos e explicações simples de tecnologia complexa geram muito valor.",
        professional: "Análises técnicas detalhadas e insights sobre o futuro da tecnologia."
      }
    };

    const categoryData = categoryInsights[category as keyof typeof categoryInsights];
    if (!categoryData) return null;

    const content = categoryData[tone as keyof typeof categoryData] || categoryData.professional;
    
    return {
      id: `category-specific-${category}-${Date.now()}`,
      suggestion_type: 'strategy',
      content,
      generated_at: new Date().toISOString()
    };
  };
  
  const getCategoryHashtags = (category: string, tone: string) => {
    const baseHashtags = {
      beauty: ['#beleza', '#skincare', '#makeup', '#beauty', '#selfcare'],
      fitness: ['#fitness', '#treino', '#saude', '#workout', '#motivation'],
      fashion: ['#moda', '#style', '#ootd', '#fashion', '#tendencia'],
      tech: ['#tech', '#inovacao', '#tecnologia', '#digital', '#futuro'],
      food: ['#gastronomia', '#receita', '#food', '#culinaria', '#chef']
    };
    
    const toneHashtags = {
      playful: ['#divertido', '#viral', '#trending'],
      educational: ['#aprenda', '#dicas', '#tutorial'],
      professional: ['#profissional', '#qualidade', '#excelencia']
    };
    
    const categoryTags = baseHashtags[category as keyof typeof baseHashtags] || ['#conteudo', '#post', '#social'];
    const toneTags = toneHashtags[tone as keyof typeof toneHashtags] || [];
    
    return [...categoryTags, ...toneTags].join(' ');
  };

  const fetchSuggestions = async () => {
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

      // Fetch post analyses to generate dynamic suggestions
      const { data: analysisData, error: analysisError } = await supabase
        .from('post_performance_ai_analysis')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false })
        .limit(10);

      if (analysisError) {
        console.error('Error fetching post analyses:', analysisError);
      }

      // If we have analysis data, generate dynamic suggestions
      if (analysisData && analysisData.length > 0) {
        const dynamicSuggestions = generateIntelligentSuggestions(analysisData, actualClientCategory);
        setSuggestions(dynamicSuggestions);
      } else {
        // Show no data message or fallback suggestions
        setSuggestions([]);
      }
    } catch (error) {
      console.error('Error in fetchSuggestions:', error);
      setSuggestions([]);
    }
    
    setLoading(false);
  };
  
  const generateFallbackSuggestions = () => {
    if (!clientCategory) return [];
    
    const suggestions = [];
    
    // Category-specific suggestions
    if (clientCategory === 'beauty') {
      suggestions.push({
        id: `fallback-beauty-${Date.now()}`,
        suggestion_type: 'caption',
        content: tone === 'playful' 
          ? "✨ Que tal um antes e depois que vai deixar todo mundo babando? Compartilhe sua rotina!"
          : "Compartilhe sua rotina de skincare com produtos que realmente funcionam. Transparência gera confiança.",
        generated_at: new Date().toISOString()
      });
    } else if (clientCategory === 'fitness') {
      suggestions.push({
        id: `fallback-fitness-${Date.now()}`,
        suggestion_type: 'caption',
        content: tone === 'educational'
          ? "Tutorial: 5 exercícios que você pode fazer em casa em menos de 15 minutos. Salva esse post!"
          : tone === 'playful'
          ? "💪 Segundou? Que nada! Vamos com tudo no treino! Quem vai comigo? 🔥"
          : "Demonstre exercícios eficazes com foco na execução correta. Educação em movimento.",
        generated_at: new Date().toISOString()
      });
    }
    
    return suggestions;
  };

  const copyToClipboard = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: "Copiado!",
      description: "Conteúdo copiado para a área de transferência",
    });
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'caption':
        return Lightbulb;
      case 'hashtags':
        return Hash;
      case 'timing':
        return Clock;
      default:
        return TrendingUp;
    }
  };

  const getSuggestionTypeLabel = (type: string) => {
    switch (type) {
      case 'caption':
        return 'Ideia de Legenda';
      case 'hashtags':
        return 'Set de Hashtags';
      case 'timing':
        return 'Melhor Horário';
      case 'audio':
        return 'Áudio Viral';
      case 'platform':
        return 'Plataforma';
      case 'strategy':
        return 'Estratégia';
      case 'format':
        return 'Formato';
      default:
        return 'Sugestão';
    }
  };

  if (!clientId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Lightbulb className="w-5 h-5 text-primary" />
            <span>Sugestões Inteligentes</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            Selecione um cliente para ver sugestões personalizadas de IA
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
          <span>Sugestões Inteligentes</span>
          <Badge variant="secondary" className="ml-auto">
            IA Gerado
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="p-4 border rounded-lg animate-pulse">
                <div className="h-4 bg-muted rounded mb-2"></div>
                <div className="h-3 bg-muted rounded mb-4"></div>
                <div className="flex gap-2">
                  <div className="h-8 bg-muted rounded flex-1"></div>
                  <div className="h-8 bg-muted rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        ) : suggestions.length === 0 ? (
          <div className="text-center py-8">
            <Lightbulb className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-2 font-medium">
              Nenhum dado de diagnóstico disponível ainda para este cliente
            </p>
            <p className="text-sm text-muted-foreground">
              Execute alguns diagnósticos de posts primeiro para gerar sugestões personalizadas baseadas em performance real.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {suggestions.map((suggestion) => {
              const Icon = getSuggestionIcon(suggestion.suggestion_type);
              return (
                <div
                  key={suggestion.id}
                  className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <Badge variant="outline" className="text-xs">
                      {getSuggestionTypeLabel(suggestion.suggestion_type)}
                    </Badge>
                  </div>
                  
                  <p className="text-sm mb-4 line-clamp-3">
                    {suggestion.content}
                  </p>
                  
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(suggestion.content)}
                      className="flex-1"
                    >
                      <Copy className="w-3 h-3 mr-1" />
                      Copiar
                    </Button>
                    <Button
                      size="sm"
                      className="flex-shrink-0"
                    >
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Usar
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

export default SmartSuggestions;