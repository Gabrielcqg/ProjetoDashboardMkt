import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Target, TrendingUp, Calendar, Edit2, Save, X } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface MonthlyPacingEditableProps {
  clientId: string;
}

interface Metric {
  name: string;
  metric: string;
  current: number;
  target: number;
  progress: number;
  forecast: number;
  status: string;
}

export const MonthlyPacingEditable = ({ clientId }: MonthlyPacingEditableProps) => {
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [editingMetric, setEditingMetric] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  const today = new Date();
  const currentDay = today.getDate();
  const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const monthProgress = (currentDay / daysInMonth) * 100;
  const currentPeriod = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;

  useEffect(() => {
    fetchTargets();
  }, [clientId]);

  const fetchTargets = async () => {
    try {
      const { data: targets, error } = await supabase
        .from('kpi_targets')
        .select('*')
        .eq('client_id', clientId)
        .eq('period', currentPeriod);

      if (error) throw error;

      // Mock current values - in production, fetch from daily_metrics
      const mockMetrics: Metric[] = [
        {
          name: 'Alcance',
          metric: 'reach',
          current: 35400,
          target: targets?.find(t => t.metric === 'reach')?.target_value || 45000,
          progress: 0,
          forecast: 43200,
          status: 'at-risk'
        },
        {
          name: 'Engajamento',
          metric: 'engagement_rate',
          current: 2850,
          target: targets?.find(t => t.metric === 'engagement_rate')?.target_value || 3200,
          progress: 0,
          forecast: 3280,
          status: 'on-track'
        },
        {
          name: 'Posts',
          metric: 'posts',
          current: 22,
          target: targets?.find(t => t.metric === 'posts')?.target_value || 28,
          progress: 0,
          forecast: 27,
          status: 'at-risk'
        },
        {
          name: 'Salvamentos',
          metric: 'saves',
          current: 980,
          target: targets?.find(t => t.metric === 'saves')?.target_value || 1000,
          progress: 0,
          forecast: 1050,
          status: 'ahead'
        }
      ];

      // Calculate progress
      mockMetrics.forEach(m => {
        m.progress = (m.current / m.target) * 100;
      });

      setMetrics(mockMetrics);
    } catch (error) {
      console.error('Error fetching targets:', error);
    }
  };

  const handleEdit = (metric: string, currentTarget: number) => {
    setEditingMetric(metric);
    setEditValue(currentTarget);
  };

  const handleSave = async (metric: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('kpi_targets')
        .upsert({
          client_id: clientId,
          metric: metric,
          period: currentPeriod,
          target_value: editValue
        }, {
          onConflict: 'client_id,metric,period'
        });

      if (error) throw error;

      toast({
        title: "Meta atualizada",
        description: "A meta foi salva com sucesso.",
      });

      await fetchTargets();
      setEditingMetric(null);
    } catch (error: any) {
      toast({
        title: "Erro",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditingMetric(null);
    setEditValue(0);
  };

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
          Ritmo Mensal (Metas)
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
          {metrics.map((metric, idx) => (
            <div key={idx} className="glass-card p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5 flex-1">
                  <span className="text-sm font-medium text-foreground">
                    {metric.name}
                  </span>
                  <div className="text-xs text-muted-foreground flex items-center gap-2">
                    {metric.current.toLocaleString()} / 
                    {editingMetric === metric.metric ? (
                      <div className="flex items-center gap-1">
                        <Input
                          type="number"
                          value={editValue}
                          onChange={(e) => setEditValue(Number(e.target.value))}
                          className="h-6 w-20 text-xs"
                          disabled={loading}
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleSave(metric.metric)}
                          disabled={loading}
                          className="h-6 w-6 p-0"
                        >
                          <Save className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleCancel}
                          disabled={loading}
                          className="h-6 w-6 p-0"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <span>{metric.target.toLocaleString()}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEdit(metric.metric, metric.target)}
                          className="h-5 w-5 p-0"
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                      </>
                    )}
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
          ))}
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
