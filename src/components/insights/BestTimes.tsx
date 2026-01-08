import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface BestTimesProps {
  clientId?: string | null;
}

export const BestTimes = ({ clientId }: BestTimesProps) => {
  // Mock data - replace with actual API call
  const heatmapData = [
    { day: 'Seg', hours: [0.8, 1.2, 2.1, 3.5, 4.8, 3.2, 2.1] },
    { day: 'Ter', hours: [0.9, 1.5, 2.8, 4.2, 5.1, 3.8, 2.3] },
    { day: 'Qua', hours: [1.1, 1.8, 3.2, 4.8, 5.5, 4.1, 2.8] },
    { day: 'Qui', hours: [1.0, 1.6, 2.9, 4.5, 5.2, 3.9, 2.5] },
    { day: 'Sex', hours: [1.2, 2.1, 3.8, 5.2, 6.1, 4.5, 3.1] },
    { day: 'Sáb', hours: [0.7, 1.1, 1.9, 2.8, 3.5, 2.9, 2.1] },
    { day: 'Dom', hours: [0.6, 0.9, 1.5, 2.3, 3.1, 2.5, 1.8] },
  ];

  const timeLabels = ['9h', '12h', '15h', '18h', '21h', '22h', '23h'];
  
  const topTimes = [
    { day: 'Sex', time: '21h', er: 6.1 },
    { day: 'Qua', time: '21h', er: 5.5 },
    { day: 'Qui', time: '21h', er: 5.2 },
  ];

  const maxValue = Math.max(...heatmapData.flatMap(d => d.hours));
  
  const getHeatColor = (value: number) => {
    const intensity = value / maxValue;
    if (intensity > 0.8) return 'bg-primary';
    if (intensity > 0.6) return 'bg-primary/80';
    if (intensity > 0.4) return 'bg-primary/60';
    if (intensity > 0.2) return 'bg-primary/40';
    return 'bg-primary/20';
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
          <Clock className="h-5 w-5 text-primary" />
          Melhor Horário para Postar
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Engajamento médio por dia e horário
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Heatmap */}
        <div className="space-y-1">
          <div className="flex gap-1 mb-2">
            <div className="w-12"></div>
            {timeLabels.map((label, idx) => (
              <div key={idx} className="flex-1 text-center text-[10px] text-muted-foreground">
                {label}
              </div>
            ))}
          </div>
          {heatmapData.map((row, rowIdx) => (
            <div key={rowIdx} className="flex gap-1 items-center">
              <div className="w-12 text-xs text-muted-foreground">{row.day}</div>
              {row.hours.map((value, colIdx) => (
                <div
                  key={colIdx}
                  className={`flex-1 h-6 rounded ${getHeatColor(value)} hover:opacity-80 transition-opacity cursor-pointer`}
                  title={`${row.day} ${timeLabels[colIdx]}: ${value.toFixed(1)}% ER`}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Top 3 Times */}
        <div className="pt-3 border-t border-border/50 space-y-2">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <TrendingUp className="h-4 w-4 text-primary" />
            Top 3 Horários
          </div>
          <div className="space-y-2">
            {topTimes.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {item.day} às {item.time}
                </span>
                <Badge variant="secondary" className="text-xs">
                  {item.er}% ER
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
