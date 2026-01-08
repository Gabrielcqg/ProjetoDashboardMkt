import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, Target, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface PrescriptiveSuggestionsProps {
  clientId?: string | null;
}

export const PrescriptiveSuggestions = ({ clientId }: PrescriptiveSuggestionsProps) => {
  const { toast } = useToast();

  // Mock data - replace with actual API call
  const suggestions = [
    {
      goal: 'Atingir ER 4,2%',
      currentValue: 3.8,
      targetValue: 4.2,
      actions: [
        { text: '+2 carrosséis por semana', impact: '+0.2%' },
        { text: 'Postar Seg-Qua às 18h', impact: '+0.15%' },
        { text: 'Incluir quiz interativo', impact: '+0.05%' }
      ],
      confidence: 85,
      timeframe: '2 semanas'
    },
    {
      goal: 'Aumentar Alcance em 20%',
      currentValue: 45000,
      targetValue: 54000,
      actions: [
        { text: '+1 Reel por semana', impact: '+4.5k' },
        { text: 'Usar top 5 hashtags', impact: '+2.8k' },
        { text: 'Colaborar com 2 creators', impact: '+1.7k' }
      ],
      confidence: 78,
      timeframe: '3 semanas'
    },
    {
      goal: 'Aumentar Salvamentos 30%',
      currentValue: 1240,
      targetValue: 1612,
      actions: [
        { text: 'CTA "Salve para depois" em todos posts', impact: '+180' },
        { text: '+3 posts educacionais/checklist', impact: '+120' },
        { text: 'Resumos e infográficos', impact: '+72' }
      ],
      confidence: 92,
      timeframe: '4 semanas'
    }
  ];

  const handleApplySuggestion = (goal: string) => {
    toast({
      title: "Plano de ação criado",
      description: `Ações para "${goal}" adicionadas ao calendário`,
    });
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-primary" />
          Sugestões Prescritivas
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          IA criou planos de ação para atingir suas metas
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions.map((suggestion, idx) => (
          <div key={idx} className="glass-card p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-foreground">
                    {suggestion.goal}
                  </span>
                </div>
                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  <span>Atual: {typeof suggestion.currentValue === 'number' && suggestion.currentValue > 100 
                    ? suggestion.currentValue.toLocaleString() 
                    : suggestion.currentValue}
                  </span>
                  <ArrowRight className="h-3 w-3" />
                  <span className="text-primary font-medium">
                    Meta: {typeof suggestion.targetValue === 'number' && suggestion.targetValue > 100 
                      ? suggestion.targetValue.toLocaleString() 
                      : suggestion.targetValue}
                  </span>
                </div>
              </div>
              <Badge variant="secondary" className="text-xs">
                {suggestion.confidence}% confiança
              </Badge>
            </div>

            <div className="space-y-2">
              {suggestion.actions.map((action, actionIdx) => (
                <div 
                  key={actionIdx}
                  className="flex items-start gap-2 text-xs"
                >
                  <CheckCircle2 className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
                  <div className="flex-1 flex items-center justify-between">
                    <span className="text-muted-foreground">{action.text}</span>
                    <span className="text-primary font-medium ml-2">
                      {action.impact}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-border/50">
              <span className="text-xs text-muted-foreground">
                Prazo: {suggestion.timeframe}
              </span>
              <Button 
                size="sm" 
                variant="outline"
                className="text-xs h-7"
                onClick={() => handleApplySuggestion(suggestion.goal)}
              >
                Aplicar Plano
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};
