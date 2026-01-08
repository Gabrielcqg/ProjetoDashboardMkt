import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Calendar, 
  MessageSquare, 
  TrendingUp, 
  FileText, 
  Users, 
  Zap,
  BarChart3,
  Lightbulb,
  PenTool,
  Bot
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

interface QuickActionsProps {
  selectedClientId: string | null;
}

export const QuickActions = ({ selectedClientId }: QuickActionsProps) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const logActivity = async (activityType: string, title: string, description?: string) => {
    if (!userProfile) return;

    try {
      await supabase.from('activities').insert({
        user_id: userProfile.user_id,
        client_id: selectedClientId,
        activity_type: activityType,
        title,
        description,
      });
    } catch (error) {
      console.error('Error logging activity:', error);
    }
  };

  const handleGenerateContent = async () => {
    if (!selectedClientId) {
      toast({
        title: "Selecionar cliente",
        description: "Por favor, selecione um cliente para gerar ideias de conteúdo.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    // Simulate AI content generation
    setTimeout(async () => {
      await logActivity(
        'ai_post_generation',
        'Novas ideias de post geradas',
        `3 novas ideias de conteúdo geradas para o cliente`
      );
      
      toast({
        title: "Conteúdo gerado!",
        description: "3 novas ideias de post foram geradas e adicionadas ao seu calendário de conteúdo.",
      });
      
      setIsGenerating(false);
    }, 2000);
  };

  const handleViewAnalytics = async () => {
    await logActivity(
      'trend_update',
      'Dashboard de análises visualizado',
      'Acessou análises detalhadas e tendências'
    );
    
    toast({
      title: "Análises abertas",
      description: "Visualizando análises de desempenho detalhadas.",
    });
  };

  const actions = [
    {
      icon: PenTool,
      title: "Gerar Conteúdo",
      description: "Criar posts com IA",
      onClick: handleGenerateContent,
      adminOnly: false,
      disabled: !selectedClientId
    },
    {
      icon: BarChart3,
      title: "Ver Análises",
      description: "Verificar métricas de performance",
      onClick: handleViewAnalytics,
      adminOnly: false,
      disabled: false
    },
    {
      icon: Calendar,
      title: "Agendar Posts",
      description: "Planejar calendário de conteúdo",
      onClick: () => navigate('/calendar'),
      adminOnly: false,
      disabled: false
    },
    {
      icon: Bot,
      title: "Assistente IA",
      description: "Obter sugestões inteligentes",
      onClick: () => navigate('/ai-assistant'),
      adminOnly: false,
      disabled: false
    },
    {
      icon: TrendingUp,
      title: "Ver Tendências",
      description: "Explorar conteúdo em alta",
      onClick: () => navigate('/trends'),
      adminOnly: false,
      disabled: false
    },
    {
      icon: Users,
      title: "Gerenciar Clientes",
      description: "Painel de gerenciamento de clientes",
      onClick: () => navigate('/clients'),
      adminOnly: true,
      disabled: false
    }
  ];

  const filteredActions = actions.filter(action => 
    !action.adminOnly || userProfile?.role === 'admin'
  );

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          Ações Rápidas
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredActions.map((action, index) => (
            <Button
              key={index}
              variant="outline"
              className="h-auto p-4 flex flex-col items-center gap-2 hover:bg-primary/5 border-border/50"
              onClick={action.onClick}
              disabled={action.disabled || isGenerating}
            >
              <action.icon className="h-5 w-5 text-primary" />
              <div className="text-center">
                <div className="font-medium text-sm">
                  {isGenerating && action.title === 'Gerar Conteúdo' ? 'Gerando...' : action.title}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {action.description}
                </div>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};