import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface CategoryBenchmarkProps {
  clientId?: string | null;
  category?: string;
}

export const CategoryBenchmark = ({ clientId, category = 'Agências de Marketing' }: CategoryBenchmarkProps) => {
  // Mock data - replace with actual API call
  const benchmarks = [
    {
      metric: 'Taxa de Engajamento',
      clientValue: 3.8,
      categoryAvg: 3.2,
      categoryTop: 5.1,
      unit: '%',
      zScore: 0.6,
      percentile: 68
    },
    {
      metric: 'Alcance Médio',
      clientValue: 45000,
      categoryAvg: 38000,
      categoryTop: 72000,
      unit: '',
      zScore: 0.8,
      percentile: 75
    },
    {
      metric: 'Posts/Semana',
      clientValue: 6.5,
      categoryAvg: 7.2,
      categoryTop: 12,
      unit: '',
      zScore: -0.3,
      percentile: 42
    },
    {
      metric: 'Taxa de Salvamento',
      clientValue: 2.1,
      categoryAvg: 1.8,
      categoryTop: 3.5,
      unit: '%',
      zScore: 0.4,
      percentile: 62
    }
  ];

  const getPerformanceColor = (percentile: number) => {
    if (percentile >= 75) return 'text-green-500';
    if (percentile >= 50) return 'text-primary';
    if (percentile >= 25) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getPerformanceBadge = (percentile: number) => {
    if (percentile >= 75) return { label: 'Top 25%', class: 'bg-green-500 text-white' };
    if (percentile >= 50) return { label: 'Acima da Média', class: 'bg-primary text-white' };
    if (percentile >= 25) return { label: 'Média', class: 'bg-yellow-500 text-white' };
    return { label: 'Abaixo da Média', class: 'bg-red-500 text-white' };
  };

  const formatValue = (value: number, unit: string) => {
    if (value > 1000) {
      return `${(value / 1000).toFixed(1)}k${unit}`;
    }
    return `${value.toLocaleString()}${unit}`;
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          Benchmark de Categoria
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Comparação com: {category}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {benchmarks.map((benchmark, idx) => {
          const badge = getPerformanceBadge(benchmark.percentile);
          const Icon = benchmark.zScore > 0 ? TrendingUp : TrendingDown;
          const vsCategoryNum = ((benchmark.clientValue - benchmark.categoryAvg) / benchmark.categoryAvg * 100);
          const vsCategory = vsCategoryNum.toFixed(1);
          
          return (
            <div key={idx} className="glass-card p-3 space-y-3">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <span className="text-sm font-medium text-foreground">
                    {benchmark.metric}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-foreground">
                      {formatValue(benchmark.clientValue, benchmark.unit)}
                    </span>
                    <Icon className={`h-3 w-3 ${getPerformanceColor(benchmark.percentile)}`} />
                  </div>
                </div>
                <Badge className={`text-xs ${badge.class}`}>
                  {badge.label}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">vs. Categoria</span>
                    <span className={getPerformanceColor(benchmark.percentile)}>
                      {vsCategoryNum > 0 ? '+' : ''}{vsCategory}%
                    </span>
                  </div>
                  <Progress 
                    value={(benchmark.clientValue / benchmark.categoryTop) * 100} 
                    className="h-1.5" 
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground block">Média da Categoria</span>
                    <span className="font-medium text-foreground">
                      {formatValue(benchmark.categoryAvg, benchmark.unit)}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-muted-foreground block">Top Performers</span>
                    <span className="font-medium text-primary">
                      {formatValue(benchmark.categoryTop, benchmark.unit)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        <div className="pt-3 border-t border-border/50 text-xs text-muted-foreground">
          <p>
            Você está no percentil {Math.round(benchmarks.reduce((sum, b) => sum + b.percentile, 0) / benchmarks.length)} 
            em relação à categoria. Continue focando nos horários de pico e formatos de alto engajamento.
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
