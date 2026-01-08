import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock } from 'lucide-react';

interface ProposalScheduleProps {
  proposal: any;
  onUpdate: (updated: any) => void;
}

export function ProposalSchedule({ proposal, onUpdate }: ProposalScheduleProps) {
  const schedule = proposal.schedule || [];

  if (schedule.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Cronograma Sugerido</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Nenhum cronograma definido ainda
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cronograma Sugerido</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {schedule.map((item: any) => (
            <div
              key={item.id}
              className="flex items-start justify-between p-4 rounded-lg border"
            >
              <div className="space-y-2 flex-1">
                <h4 className="font-medium">{item.title || 'Post sem título'}</h4>
                
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {new Date(item.scheduled_date).toLocaleDateString('pt-BR')}
                  </div>
                  
                  {item.scheduled_time && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {item.scheduled_time}
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Badge variant="outline">{item.platform}</Badge>
                  {item.format && (
                    <Badge variant="secondary">{item.format}</Badge>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}