import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Send, 
  Check, 
  X, 
  Copy, 
  FileDown, 
  Calendar as CalendarIcon,
  Edit,
  Sparkles
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ProposalBrief } from './ProposalBrief';
import { ProposalSchedule } from './ProposalSchedule';
import { ProposalComments } from './ProposalComments';
import { ProposalHistory } from './ProposalHistory';
import { StatusChangeDialog } from './StatusChangeDialog';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface ProposalDetailProps {
  proposal: any;
  onUpdate: (updated: any) => void;
  onStatusChange: (proposalId: string, status: string, note?: string) => void;
  onRefresh: () => void;
}

export function ProposalDetail({
  proposal,
  onUpdate,
  onStatusChange,
  onRefresh,
}: ProposalDetailProps) {
  const { userProfile } = useAuth();
  const isAdmin = userProfile?.role === 'admin';
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [targetStatus, setTargetStatus] = useState<string>('');

  const handleDuplicate = async () => {
    try {
      const { data, error } = await supabase.functions.invoke(
        `proposals-api/${proposal.id}/duplicate`,
        { method: 'POST' }
      );

      if (error) throw error;

      toast.success('Proposta duplicada!');
      onRefresh();
    } catch (error: any) {
      console.error('Error duplicating:', error);
      toast.error('Erro ao duplicar proposta');
    }
  };

  const handleExportPDF = () => {
    toast.info('Exportação de PDF em desenvolvimento');
  };

  const handleSchedule = () => {
    toast.info('Agendamento em desenvolvimento');
  };

  const openStatusDialog = (status: string) => {
    setTargetStatus(status);
    setShowStatusDialog(true);
  };

  const handleConfirmStatus = (note: string) => {
    onStatusChange(proposal.id, targetStatus, note);
    setShowStatusDialog(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-2xl">{proposal.title}</CardTitle>
              <p className="text-sm text-muted-foreground">
                Cliente: {proposal.client?.name || 'N/A'}
              </p>
            </div>
            <Badge>
              {proposal.status === 'draft' && 'Rascunho'}
              {proposal.status === 'in_review' && 'Em revisão'}
              {proposal.status === 'approved' && 'Aprovada'}
              {proposal.status === 'rejected' && 'Reprovada'}
              {proposal.status === 'scheduled' && 'Agendada'}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {/* Admin actions */}
            {isAdmin && (
              <>
                {proposal.status === 'draft' && (
                  <Button
                    size="sm"
                    onClick={() => openStatusDialog('in_review')}
                  >
                    <Send className="h-4 w-4 mr-2" />
                    Enviar para Revisão
                  </Button>
                )}

                {proposal.status === 'approved' && (
                  <Button
                    size="sm"
                    onClick={handleSchedule}
                  >
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    Agendar no Calendário
                  </Button>
                )}

                <Button variant="outline" size="sm" onClick={handleDuplicate}>
                  <Copy className="h-4 w-4 mr-2" />
                  Duplicar
                </Button>

                <Button variant="outline" size="sm" onClick={handleExportPDF}>
                  <FileDown className="h-4 w-4 mr-2" />
                  Exportar PDF
                </Button>
              </>
            )}

            {/* Client actions */}
            {!isAdmin && proposal.status === 'in_review' && (
              <>
                <Button
                  size="sm"
                  onClick={() => openStatusDialog('approved')}
                >
                  <Check className="h-4 w-4 mr-2" />
                  Aprovar
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openStatusDialog('rejected')}
                >
                  <X className="h-4 w-4 mr-2" />
                  Solicitar Alteração
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="resumo" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="resumo">Resumo</TabsTrigger>
          <TabsTrigger value="brief">Brief</TabsTrigger>
          <TabsTrigger value="cronograma">Cronograma</TabsTrigger>
          <TabsTrigger value="comentarios">Comentários</TabsTrigger>
          <TabsTrigger value="historico">Histórico</TabsTrigger>
        </TabsList>

        <TabsContent value="resumo" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Objetivo</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {proposal.objective || 'Não especificado'}
              </p>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Plataformas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {proposal.platforms?.map((platform: string) => (
                    <Badge key={platform} variant="outline">
                      {platform}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Período</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">
                  {proposal.period_from && proposal.period_to
                    ? `${new Date(proposal.period_from).toLocaleDateString('pt-BR')} - ${new Date(proposal.period_to).toLocaleDateString('pt-BR')}`
                    : 'Não especificado'}
                </p>
              </CardContent>
            </Card>
          </div>

          {proposal.budget && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Orçamento</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm">
                  R$ {Number(proposal.budget).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="brief">
          <ProposalBrief proposal={proposal} onUpdate={onUpdate} />
        </TabsContent>

        <TabsContent value="cronograma">
          <ProposalSchedule proposal={proposal} onUpdate={onUpdate} />
        </TabsContent>

        <TabsContent value="comentarios">
          <ProposalComments proposalId={proposal.id} comments={proposal.comments || []} />
        </TabsContent>

        <TabsContent value="historico">
          <ProposalHistory history={proposal.history || []} />
        </TabsContent>
      </Tabs>

      <StatusChangeDialog
        open={showStatusDialog}
        onOpenChange={setShowStatusDialog}
        targetStatus={targetStatus}
        onConfirm={handleConfirmStatus}
      />
    </div>
  );
}