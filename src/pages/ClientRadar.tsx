import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Legend } from 'recharts';
import { Activity, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const ClientRadar = () => {
  const [compareMode, setCompareMode] = useState<'none' | 'category'>('none');
  const [selectedClientId, setSelectedClientId] = useState<string>('client1');

  // Mock data - replace with actual API call
  const radarData = [
    {
      metric: 'Alcance',
      client: 85,
      category: 65,
      fullMark: 100,
    },
    {
      metric: 'Engajamento',
      client: 78,
      category: 72,
      fullMark: 100,
    },
    {
      metric: 'Salvamentos',
      client: 92,
      category: 68,
      fullMark: 100,
    },
    {
      metric: 'Crescimento',
      client: 70,
      category: 75,
      fullMark: 100,
    },
    {
      metric: 'Consistência',
      client: 88,
      category: 70,
      fullMark: 100,
    },
  ];

  const overallScore = Math.round(
    radarData.reduce((sum, item) => sum + item.client, 0) / radarData.length
  );

  const metrics = [
    { name: 'Alcance', value: 85, change: '+12%', status: 'up' },
    { name: 'Engajamento', value: 78, change: '+5%', status: 'up' },
    { name: 'Salvamentos', value: 92, change: '+18%', status: 'up' },
    { name: 'Crescimento', value: 70, change: '-3%', status: 'down' },
    { name: 'Consistência', value: 88, change: '+8%', status: 'up' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-aurora">Radar de Cliente</h1>
            <p className="text-muted-foreground">
              Análise multidimensional de performance
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Select value={selectedClientId} onValueChange={setSelectedClientId}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Selecionar Cliente" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="client1">Cliente Demo 1</SelectItem>
                <SelectItem value="client2">Cliente Demo 2</SelectItem>
                <SelectItem value="client3">Cliente Demo 3</SelectItem>
              </SelectContent>
            </Select>

            <Select value={compareMode} onValueChange={(v) => setCompareMode(v as any)}>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Comparar com..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sem Comparação</SelectItem>
                <SelectItem value="category">Com Categoria</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Overall Score */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="glass-card md:col-span-2">
            <CardHeader>
              <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Score Geral de Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="text-6xl font-bold text-primary">{overallScore}</div>
                  <div className="text-sm text-muted-foreground">/ 100</div>
                </div>
                <div className="flex-1 space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Performance geral comparada aos principais indicadores de sucesso.
                  </p>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-500 font-medium">
                      +8% vs. mês anterior
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-foreground">
                Pontos Fortes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {metrics
                .sort((a, b) => b.value - a.value)
                .slice(0, 3)
                .map((metric, idx) => (
                  <div key={idx} className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">{metric.name}</span>
                    <Badge variant="secondary" className="text-xs">
                      {metric.value}/100
                    </Badge>
                  </div>
                ))}
            </CardContent>
          </Card>
        </div>

        {/* Radar Chart */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg font-medium text-foreground">
              Análise Multidimensional
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {compareMode === 'category' 
                ? 'Seu cliente (azul) vs. média da categoria (laranja)' 
                : 'Distribuição de métricas do cliente'}
            </p>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="hsl(var(--border))" />
                <PolarAngleAxis 
                  dataKey="metric" 
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <PolarRadiusAxis 
                  angle={90} 
                  domain={[0, 100]}
                  tick={{ fill: 'hsl(var(--muted-foreground))' }}
                />
                <Radar
                  name="Cliente"
                  dataKey="client"
                  stroke="hsl(var(--primary))"
                  fill="hsl(var(--primary))"
                  fillOpacity={0.6}
                />
                {compareMode === 'category' && (
                  <Radar
                    name="Categoria"
                    dataKey="category"
                    stroke="hsl(var(--aurora))"
                    fill="hsl(var(--aurora))"
                    fillOpacity={0.3}
                  />
                )}
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Detailed Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.map((metric, idx) => (
            <Card key={idx} className="glass-card">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <p className="text-sm text-muted-foreground">{metric.name}</p>
                    <p className="text-2xl font-bold text-foreground">{metric.value}</p>
                  </div>
                  <Badge 
                    variant={metric.status === 'up' ? 'default' : 'secondary'}
                    className={metric.status === 'up' ? 'bg-green-500' : 'bg-red-500'}
                  >
                    {metric.change}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ClientRadar;
