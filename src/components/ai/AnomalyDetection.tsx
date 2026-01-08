import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, TrendingDown, TrendingUp, Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface AnomalyDetectionProps {
  clientId?: string | null;
}

export const AnomalyDetection = ({ clientId }: AnomalyDetectionProps) => {
  // Mock data - replace with actual API call
  const anomalies = [
    {
      date: '2025-10-15',
      metric: 'engagement_rate',
      metricLabel: 'Taxa de Engajamento',
      expected: 3.8,
      actual: 1.2,
      deviation: -68.4,
      severity: 'high',
      cause: 'Post fora do horário ideal (23h30)',
      recommendation: 'Repostar às 18h ou 21h para melhor alcance'
    },
    {
      date: '2025-10-12',
      metric: 'reach',
      metricLabel: 'Alcance',
      expected: 45000,
      actual: 82000,
      deviation: 82.2,
      severity: 'positive',
      cause: 'Carrossel viral com 3x mais compartilhamentos',
      recommendation: 'Replicar formato: 5 slides + quiz interativo'
    },
    {
      date: '2025-10-08',
      metric: 'saves',
      metricLabel: 'Salvamentos',
      expected: 120,
      actual: 45,
      deviation: -62.5,
      severity: 'medium',
      cause: 'Falta de CTA para salvar conteúdo',
      recommendation: 'Adicionar "Salve para consultar depois" no final'
    },
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-red-500';
      case 'medium': return 'text-yellow-500';
      case 'positive': return 'text-green-500';
      default: return 'text-muted-foreground';
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'high': return <Badge variant="destructive" className="text-xs">Crítico</Badge>;
      case 'medium': return <Badge variant="secondary" className="text-xs">Atenção</Badge>;
      case 'positive': return <Badge className="text-xs bg-green-500 text-white">Positivo</Badge>;
      default: return null;
    }
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-primary" />
          Detecção de Anomalias
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          IA identificou {anomalies.length} eventos fora do padrão
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {anomalies.map((anomaly, idx) => {
          const Icon = anomaly.deviation > 0 ? TrendingUp : TrendingDown;
          return (
            <Alert key={idx} className="glass-card border-l-4" style={{
              borderLeftColor: anomaly.severity === 'high' ? 'hsl(var(--destructive))' : 
                              anomaly.severity === 'positive' ? 'hsl(142 76% 36%)' : 
                              'hsl(var(--warning))'
            }}>
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className={`h-4 w-4 ${getSeverityColor(anomaly.severity)}`} />
                    <span className="text-sm font-medium text-foreground">
                      {anomaly.metricLabel}
                    </span>
                  </div>
                  {getSeverityBadge(anomaly.severity)}
                </div>
                
                <div className="text-xs space-y-1">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span>{new Date(anomaly.date).toLocaleDateString('pt-BR')}</span>
                    <span>•</span>
                    <span className={getSeverityColor(anomaly.severity)}>
                      {anomaly.deviation > 0 ? '+' : ''}{anomaly.deviation.toFixed(1)}% do esperado
                    </span>
                  </div>
                  
                  <AlertDescription className="text-xs">
                    <div className="space-y-1 mt-2">
                      <p className="text-muted-foreground">
                        <strong>Causa provável:</strong> {anomaly.cause}
                      </p>
                      <p className="text-primary">
                        <strong>Recomendação:</strong> {anomaly.recommendation}
                      </p>
                    </div>
                  </AlertDescription>
                </div>
              </div>
            </Alert>
          );
        })}

        <div className="pt-2 border-t border-border/50">
          <div className="flex items-start gap-2 text-xs text-muted-foreground">
            <Info className="h-3 w-3 mt-0.5 text-primary" />
            <p>
              A IA analisa continuamente suas métricas e identifica padrões anormais automaticamente.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
