import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, TrendingUp, Calendar } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface MonthlyPacingProps {
  clientId?: string | null;
}

export const MonthlyPacing = ({ clientId }: MonthlyPacingProps) => {
  // Mock data - replace with actual API call
  const today = new Date();
  const currentDay = today.getDate();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const monthProgress = (currentDay / daysInMonth) * 100;

  const metrics = [
    {
      name: 'Alcance',
      current: 35400,
      target: 45000,
      progress: 78.7,
      forecast: 43200,
      status: 'at-risk'
    },
    {
      name: 'Engajamento',
      current: 2850,
      target: 3200,
      progress: 89.1,
      forecast: 3280,
      status: 'on-track'
    },
    {
      name: 'Posts',
      current: 22,
      target: 28,
      progress: 78.6,
      forecast: 27,
      status: 'at-risk'
    },
    {
      name: 'Salvamentos',
      current: 980,
      target: 1000,
      progress: 98.0,
      forecast: 1050,
      status: 'ahead'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ahead': return 'text-green-500';
      case 'on-track': return 'text-primary';
      case 'at-risk': return 'text-yellow-500';
      case 'behind': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'ahead': return 'Acima';
      case 'on-track': return 'No ritmo';
      case 'at-risk': return 'Atenção';
      case 'behind': return 'Abaixo';
      default: return status;
    }
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      ahead: 'bg-green-500 text-white',
      'on-track': 'bg-primary text-white',
      'at-risk': 'bg-yellow-500 text-white',
      behind: 'bg-red-500 text-white'
    };
    return colors[status as keyof typeof colors] || '';
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          Ritmo Mensal (Pacing)
        </CardTitle>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Calendar className="h-3 w-3" />
          <span>Dia {currentDay} de {daysInMonth}</span>
          <span>•</span>
          <span>{monthProgress.toFixed(0)}% do mês</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Month Progress Bar */}
        <div className="glass-card p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Progresso do Mês</span>
            <span className="font-medium text-foreground">{monthProgress.toFixed(1)}%</span>
          </div>
          <Progress value={monthProgress} className="h-2" />
        </div>

        {/* Metrics Pacing */}
        <div className="space-y-3">
          {metrics.map((metric, idx) => {
            const isAhead = metric.progress > monthProgress;
            const isBehind = metric.progress < monthProgress - 10;
            
            return (
              <div key={idx} className="glass-card p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-sm font-medium text-foreground">
                      {metric.name}
                    </span>
                    <div className="text-xs text-muted-foreground">
                      {metric.current.toLocaleString()} / {metric.target.toLocaleString()}
                    </div>
                  </div>
                  <Badge className={`text-xs ${getStatusBadge(metric.status)}`}>
                    {getStatusLabel(metric.status)}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <Progress value={metric.progress} className="h-1.5" />
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-muted-foreground">
                      {metric.progress.toFixed(1)}% da meta
                    </span>
                    <span className={getStatusColor(metric.status)}>
                      Previsão: {metric.forecast.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="pt-3 border-t border-border/50 flex items-start gap-2 text-xs">
          <TrendingUp className="h-3 w-3 text-primary mt-0.5 flex-shrink-0" />
          <p className="text-muted-foreground">
            Você está {monthProgress > 70 ? 'no ritmo certo' : 'levemente abaixo'} para atingir as metas. 
            Continue postando regularmente nos horários de pico.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
