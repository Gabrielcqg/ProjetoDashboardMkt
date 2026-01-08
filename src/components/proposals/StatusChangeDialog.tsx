import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface StatusChangeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetStatus: string;
  onConfirm: (note: string) => void;
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    draft: 'Rascunho',
    in_review: 'Em Revisão',
    approved: 'Aprovada',
    rejected: 'Reprovada',
    scheduled: 'Agendada',
  };
  return labels[status] || status;
};

export function StatusChangeDialog({
  open,
  onOpenChange,
  targetStatus,
  onConfirm,
}: StatusChangeDialogProps) {
  const [note, setNote] = useState('');

  const handleConfirm = () => {
    onConfirm(note);
    setNote('');
  };

  const requiresNote = targetStatus === 'rejected';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            Alterar status para: {getStatusLabel(targetStatus)}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div>
            <Label htmlFor="note">
              {requiresNote ? 'Motivo da reprovação *' : 'Observação (opcional)'}
            </Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                requiresNote
                  ? 'Explique o motivo da reprovação...'
                  : 'Adicione uma observação...'
              }
              rows={4}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={requiresNote && !note.trim()}
          >
            Confirmar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}