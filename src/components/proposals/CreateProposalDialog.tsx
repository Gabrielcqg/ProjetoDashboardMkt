import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ClientSelector } from '@/components/dashboard/ClientSelector';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface CreateProposalDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProposalCreated: (proposal: any) => void;
}

export function CreateProposalDialog({
  open,
  onOpenChange,
  onProposalCreated,
}: CreateProposalDialogProps) {
  const [loading, setLoading] = useState(false);
  const [clientId, setClientId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [objective, setObjective] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!clientId || !title) {
      toast.error('Preencha os campos obrigatórios');
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.functions.invoke('proposals-api', {
        body: {
          clientId,
          title,
          objective,
          platforms: [],
          period: {},
          kpis: {},
        },
        method: 'POST',
      });

      if (error) throw error;

      onProposalCreated(data);
      onOpenChange(false);
      
      // Reset form
      setClientId('');
      setTitle('');
      setObjective('');
    } catch (error: any) {
      console.error('Error creating proposal:', error);
      toast.error('Erro ao criar proposta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Nova Proposta de Conteúdo</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="client">Cliente *</Label>
            <ClientSelector
              selectedClientId={clientId || null}
              onClientChange={setClientId}
            />
          </div>

          <div>
            <Label htmlFor="title">Título *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Campanha Black Friday 2025"
              required
            />
          </div>

          <div>
            <Label htmlFor="objective">Objetivo</Label>
            <Textarea
              id="objective"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Descreva o objetivo desta proposta..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Criando...' : 'Criar Proposta'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}