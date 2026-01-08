import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Clock, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ProposalsListProps {
  proposals: any[];
  selectedProposal: any;
  onSelectProposal: (proposal: any) => void;
  loading: boolean;
}

const getStatusBadge = (status: string) => {
  const statusMap: Record<string, { label: string; variant: any }> = {
    draft: { label: 'Rascunho', variant: 'secondary' },
    in_review: { label: 'Em revisão', variant: 'default' },
    approved: { label: 'Aprovada', variant: 'default' },
    rejected: { label: 'Reprovada', variant: 'destructive' },
    scheduled: { label: 'Agendada', variant: 'default' },
  };

  return statusMap[status] || { label: status, variant: 'secondary' };
};

export function ProposalsList({
  proposals,
  selectedProposal,
  onSelectProposal,
  loading,
}: ProposalsListProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-4">
            <Skeleton className="h-6 w-3/4 mb-2" />
            <Skeleton className="h-4 w-1/2 mb-2" />
            <Skeleton className="h-4 w-full" />
          </Card>
        ))}
      </div>
    );
  }

  if (proposals.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-muted-foreground">
          Nenhuma proposta encontrada
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {proposals.map((proposal) => {
        const statusInfo = getStatusBadge(proposal.status);
        const isSelected = selectedProposal?.id === proposal.id;

        return (
          <Card
            key={proposal.id}
            className={cn(
              'p-4 cursor-pointer transition-all hover:shadow-md',
              isSelected && 'ring-2 ring-primary'
            )}
            onClick={() => onSelectProposal(proposal)}
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-sm line-clamp-2">
                  {proposal.title}
                </h3>
                <Badge variant={statusInfo.variant} className="shrink-0 text-xs">
                  {statusInfo.label}
                </Badge>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <User className="h-3 w-3" />
                <span className="line-clamp-1">
                  {proposal.client?.name || 'Cliente'}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span>
                  {formatDistanceToNow(new Date(proposal.updated_at), {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </span>
              </div>

              {proposal.creator && (
                <p className="text-xs text-muted-foreground">
                  Por: {proposal.creator.full_name}
                </p>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}