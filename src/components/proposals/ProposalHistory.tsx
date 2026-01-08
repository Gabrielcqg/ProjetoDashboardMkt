import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowRight } from 'lucide-react';

interface ProposalHistoryProps {
  history: any[];
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    draft: 'Rascunho',
    in_review: 'Em revisão',
    approved: 'Aprovada',
    rejected: 'Reprovada',
    scheduled: 'Agendada',
  };
  return labels[status] || status;
};

export function ProposalHistory({ history }: ProposalHistoryProps) {
  if (history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Alterações</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            Nenhuma alteração de status ainda
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico de Alterações</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {history.map((item: any) => (
            <div
              key={item.id}
              className="flex items-start gap-4 p-4 rounded-lg border"
            >
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  {item.status_before && (
                    <Badge variant="outline">
                      {getStatusLabel(item.status_before)}
                    </Badge>
                  )}
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  <Badge>
                    {getStatusLabel(item.status_after)}
                  </Badge>
                </div>

                {item.note && (
                  <p className="text-sm text-muted-foreground">
                    {item.note}
                  </p>
                )}

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>
                    Por: {item.changer?.full_name || 'Usuário'}
                  </span>
                  <span>•</span>
                  <span>
                    {formatDistanceToNow(new Date(item.created_at), {
                      addSuffix: true,
                      locale: ptBR,
                    })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}