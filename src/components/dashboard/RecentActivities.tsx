import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { 
  Activity, 
  MessageSquare, 
  TrendingUp, 
  Calendar, 
  CheckCircle, 
  Lightbulb 
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { formatDistanceToNow } from 'date-fns';

interface ActivityItem {
  id: string;
  activity_type: string;
  title: string;
  description?: string;
  created_at: string;
  client_id?: string;
}

interface RecentActivitiesProps {
  selectedClientId: string | null;
}

const activityIcons = {
  ai_interaction: MessageSquare,
  trend_update: TrendingUp,
  content_calendar_post: Calendar,
  client_approval: CheckCircle,
  ai_post_generation: Lightbulb,
};

const activityColors = {
  ai_interaction: 'bg-blue-500/10 text-blue-600 border-blue-200',
  trend_update: 'bg-green-500/10 text-green-600 border-green-200',
  content_calendar_post: 'bg-purple-500/10 text-purple-600 border-purple-200',
  client_approval: 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
  ai_post_generation: 'bg-amber-500/10 text-amber-600 border-amber-200',
};

export const RecentActivities = ({ selectedClientId }: RecentActivitiesProps) => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { userProfile } = useAuth();

  useEffect(() => {
    generateSimulatedActivities();
  }, [selectedClientId, userProfile]);

  const generateSimulatedActivities = async () => {
    if (!userProfile) return;

    setLoading(true);
    
    // Simulate realistic activities
    const simulatedActivities: ActivityItem[] = [
      {
        id: '1',
        activity_type: 'ai_post_generation',
        title: 'Post gerado por IA',
        description: 'Novo conteúdo criado para Instagram sobre tendências de moda',
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        client_id: selectedClientId
      },
      {
        id: '2',
        activity_type: 'content_calendar_post',
        title: 'Post agendado',
        description: 'Conteúdo programado para publicação às 18h',
        created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        client_id: selectedClientId
      },
      {
        id: '3',
        activity_type: 'trend_update',
        title: 'Trending hashtag detectada',
        description: '#VerãoModa2024 está em alta - considere incluir em próximos posts',
        created_at: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
        client_id: selectedClientId
      },
      {
        id: '4',
        activity_type: 'client_approval',
        title: 'Conteúdo aprovado',
        description: 'Campanha de lançamento aprovada pelo cliente',
        created_at: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
        client_id: selectedClientId
      },
      {
        id: '5',
        activity_type: 'ai_interaction',
        title: 'Assistente IA consultado',
        description: 'Sugestões de melhoria para taxa de engajamento solicitadas',
        created_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        client_id: selectedClientId
      }
    ];

    setActivities(simulatedActivities);
    setLoading(false);
  };

  if (loading) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            Recent Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="h-8 w-8 bg-muted/50 rounded-full animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted/50 rounded animate-pulse" />
                  <div className="h-3 bg-muted/50 rounded w-3/4 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-medium text-foreground flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          Atividades Recentes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[300px]">
          {activities.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Nenhuma atividade recente</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => {
                const IconComponent = activityIcons[activity.activity_type as keyof typeof activityIcons] || Activity;
                const colorClass = activityColors[activity.activity_type as keyof typeof activityColors] || 'bg-muted text-muted-foreground';
                
                return (
                  <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                    <div className={`p-2 rounded-full ${colorClass}`}>
                      <IconComponent className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-foreground">
                        {activity.title}
                      </p>
                      {activity.description && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {activity.description}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {activity.activity_type.replace('_', ' ')}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};