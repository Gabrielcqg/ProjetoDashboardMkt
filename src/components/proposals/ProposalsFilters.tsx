import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ClientSelector } from '@/components/dashboard/ClientSelector';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProposalsFiltersProps {
  filters: {
    clientId: string | null;
    status: string | null;
    from: string | null;
    to: string | null;
    q: string;
  };
  onFiltersChange: (filters: any) => void;
  onClose: () => void;
}

export function ProposalsFilters({
  filters,
  onFiltersChange,
  onClose,
}: ProposalsFiltersProps) {
  const updateFilter = (key: string, value: any) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const clearFilters = () => {
    onFiltersChange({
      clientId: null,
      status: null,
      from: null,
      to: null,
      q: '',
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">Filtros</CardTitle>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
          >
            Limpar
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label>Buscar</Label>
            <Input
              placeholder="Título ou objetivo..."
              value={filters.q}
              onChange={(e) => updateFilter('q', e.target.value)}
            />
          </div>

          <div>
            <Label>Cliente</Label>
            <ClientSelector
              selectedClientId={filters.clientId}
              onClientChange={(id) => updateFilter('clientId', id)}
            />
          </div>

          <div>
            <Label>Status</Label>
            <Select
              value={filters.status || 'all'}
              onValueChange={(value) => updateFilter('status', value === 'all' ? null : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="draft">Rascunho</SelectItem>
                <SelectItem value="in_review">Em revisão</SelectItem>
                <SelectItem value="approved">Aprovada</SelectItem>
                <SelectItem value="rejected">Reprovada</SelectItem>
                <SelectItem value="scheduled">Agendada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Período</Label>
            <div className="flex gap-2">
              <Input
                type="date"
                value={filters.from || ''}
                onChange={(e) => updateFilter('from', e.target.value)}
              />
              <Input
                type="date"
                value={filters.to || ''}
                onChange={(e) => updateFilter('to', e.target.value)}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}