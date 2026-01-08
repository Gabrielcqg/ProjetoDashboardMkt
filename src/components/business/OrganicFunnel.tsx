import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingDown, Eye, MousePointer, Bookmark, MousePointerClick } from 'lucide-react';

interface OrganicFunnelProps {
  clientId?: string | null;
}

export const OrganicFunnel = ({ clientId }: OrganicFunnelProps) => {
  // Mock data - Replace with actual API call
  const funnelData = [
    { 
      stage: 'Impressões', 
      value: 180000, 
      percentage: 100, 
      icon: Eye,
      color: 'bg-primary/20',
      borderColor: 'border-primary'
    },
    { 
      stage: 'Alcance', 
      value: 61000, 
      percentage: 33.9, 
      icon: TrendingDown,
      color: 'bg-primary/40',
      borderColor: 'border-primary'
    },
    { 
      stage: 'Engajamentos', 
      value: 8200, 
      percentage: 13.4, 
      icon: MousePointer,
      color: 'bg-primary/60',
      borderColor: 'border-primary'
    },
    { 
      stage: 'Salvamentos', 
      value: 1200, 
      percentage: 14.6, 
      icon: Bookmark,
      color: 'bg-primary/80',
      borderColor: 'border-primary'
    },
    { 
      stage: 'Cliques', 
      value: 480, 
      percentage: 40.0, 
      icon: MousePointerClick,
      color: 'bg-primary',
      borderColor: 'border-primary'
    },
  ];

  const conversionRates = [
    { from: 'Impressões', to: 'Alcance', rate: 33.9 },
    { from: 'Alcance', to: 'Engajamentos', rate: 13.4 },
    { from: 'Engajamentos', to: 'Salvamentos', rate: 14.6 },
    { from: 'Salvamentos', to: 'Cliques', rate: 40.0 },
  ];

  // Calculated cumulative percentages from Impressões as 100%
  const cumulativePercentages = [
    100, // Impressões
    (61000 / 180000 * 100), // Alcance: ~33.9%
    (8200 / 180000 * 100), // Engajamentos: ~4.6%
    (1200 / 180000 * 100), // Salvamentos: ~0.7%
    (480 / 180000 * 100), // Cliques: ~0.3%
  ];

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-medium text-foreground">
          Funil Orgânico
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Jornada do usuário e taxas de conversão
        </p>
      </CardHeader>
      <CardContent className="min-h-[420px] p-4 md:p-6">
        <div className="space-y-4">
          {funnelData.map((stage, idx) => {
            const Icon = stage.icon;
            const prevStage = funnelData[idx - 1];
            const stepRate = prevStage 
              ? ((stage.value / Math.max(1, prevStage.value)) * 100).toFixed(1) 
              : '100.0';
            const cumulativePercent = cumulativePercentages[idx].toFixed(1);
            const cumulativeWidth = cumulativePercentages[idx];

            const ariaLabel = `${stage.stage}: ${stage.value.toLocaleString('pt-BR')} — ${cumulativePercent}% do total — ${stepRate}% conversão da etapa`;

            return (
              <div 
                key={idx}
                role="group"
                aria-label={ariaLabel}
                className="w-full rounded-2xl border border-primary/10 bg-primary/15 hover:bg-primary/20 transition-all p-4 md:p-5"
              >
                <div className="grid grid-cols-12 gap-2 items-center">
                  <div className="col-span-7 md:col-span-8 flex items-center gap-2">
                    <Icon className="h-5 w-5 text-foreground flex-shrink-0" />
                    <span className="text-sm md:text-base font-medium text-foreground">
                      {stage.stage}
                    </span>
                  </div>
                  <div className="col-span-5 md:col-span-4 text-right">
                    <div className="text-base md:text-lg font-bold text-foreground">
                      {stage.value.toLocaleString('pt-BR')}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-muted-foreground flex items-center justify-between mt-2">
                  <span>{cumulativePercent}% do total</span>
                  {prevStage && (
                    <span>{stepRate}% conversão da etapa</span>
                  )}
                </div>

                {/* Optional inner progress strip */}
                <div className="mt-3 h-1.5 w-full rounded bg-background/10">
                  <div 
                    className="h-1.5 rounded bg-primary/60"
                    style={{ width: `${Math.min(cumulativeWidth, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 pt-4 border-t border-border/50 space-y-2">
          <p className="text-xs font-medium text-foreground">Resumo de Conversões</p>
          {conversionRates.map((rate, idx) => (
            <div key={idx} className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {rate.from} → {rate.to}
              </span>
              <span className="font-medium text-foreground">
                {rate.rate}%
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
