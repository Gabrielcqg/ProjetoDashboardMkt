import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Plus, Filter } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ProposalsList } from '@/components/proposals/ProposalsList';
import { ProposalDetail } from '@/components/proposals/ProposalDetail';
import { CreateProposalDialog } from '@/components/proposals/CreateProposalDialog';
import { ProposalsFilters } from '@/components/proposals/ProposalsFilters';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export default function Proposals() {
  const { userProfile } = useAuth();
  const isAdmin = userProfile?.role === 'admin';

  const [proposals, setProposals] = useState<any[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    clientId: null as string | null,
    status: null as string | null,
    from: null as string | null,
    to: null as string | null,
    q: '',
  });

  useEffect(() => {
    loadProposals();
  }, [filters]);

  const loadProposals = async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams();
      if (filters.clientId) params.append('clientId', filters.clientId);
      if (filters.status) params.append('status', filters.status);
      if (filters.from) params.append('from', filters.from);
      if (filters.to) params.append('to', filters.to);
      if (filters.q) params.append('q', filters.q);

      const { data, error } = await supabase.functions.invoke('proposals-api', {
        body: null,
        method: 'GET',
      });

      if (error) throw error;

      setProposals(data || []);
    } catch (error: any) {
      console.error('Error loading proposals:', error);
      toast.error('Erro ao carregar propostas');
    } finally {
      setLoading(false);
    }
  };

  const handleProposalCreated = (newProposal: any) => {
    setProposals([newProposal, ...proposals]);
    setSelectedProposal(newProposal);
    toast.success('Proposta criada com sucesso!');
  };

  const handleProposalUpdated = (updatedProposal: any) => {
    setProposals(proposals.map(p => 
      p.id === updatedProposal.id ? updatedProposal : p
    ));
    setSelectedProposal(updatedProposal);
    toast.success('Proposta atualizada!');
  };

  const handleStatusChange = async (proposalId: string, newStatus: string, note?: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('proposals-api', {
        body: { status: newStatus, note },
        method: 'POST',
      });

      if (error) throw error;

      handleProposalUpdated(data);
      toast.success('Status atualizado!');
    } catch (error: any) {
      console.error('Error changing status:', error);
      toast.error('Erro ao alterar status');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Propostas de Conteúdo
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Gerencie propostas e aprove conteúdos para seus clientes
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filtros
            </Button>

            {isAdmin && (
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nova Proposta
              </Button>
            )}
          </div>
        </div>

        {/* Filters */}
        {showFilters && (
          <ProposalsFilters
            filters={filters}
            onFiltersChange={setFilters}
            onClose={() => setShowFilters(false)}
          />
        )}

        {/* Two-pane layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: List */}
          <div className="lg:col-span-1">
            <ProposalsList
              proposals={proposals}
              selectedProposal={selectedProposal}
              onSelectProposal={setSelectedProposal}
              loading={loading}
            />
          </div>

          {/* Right: Detail */}
          <div className="lg:col-span-2">
            {selectedProposal ? (
              <ProposalDetail
                proposal={selectedProposal}
                onUpdate={handleProposalUpdated}
                onStatusChange={handleStatusChange}
                onRefresh={loadProposals}
              />
            ) : (
              <div className="flex items-center justify-center h-[600px] rounded-lg border border-dashed">
                <p className="text-muted-foreground">
                  Selecione uma proposta para ver os detalhes
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <CreateProposalDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onProposalCreated={handleProposalCreated}
      />
    </DashboardLayout>
  );
}