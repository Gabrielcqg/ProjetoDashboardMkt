import { useState } from 'react';
import { OrganicFunnel } from '@/components/business/OrganicFunnel';
import { ClientSelector } from '@/components/dashboard/ClientSelector';
import { Button } from '@/components/ui/button';
import { RefreshCw, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const FunnelPreview = () => {
  const navigate = useNavigate();
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState('2025-10');
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const periodOptions = [
    { value: '2025-08', label: 'Agosto 2025' },
    { value: '2025-09', label: 'Setembro 2025' },
    { value: '2025-10', label: 'Outubro 2025' },
    { value: '2025-11', label: 'Novembro 2025' },
    { value: '2025-12', label: 'Dezembro 2025' },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Controls Bar */}
      <div className="sticky top-0 z-10 bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/')}
            className="gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Button>

          <div className="flex items-center gap-3">
            <div className="w-48">
              <ClientSelector
                selectedClientId={selectedClientId || undefined}
                onClientChange={setSelectedClientId}
              />
            </div>

            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                {periodOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="icon"
              onClick={handleRefresh}
              title="Atualizar"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground">
              Funil Orgânico - Visualização Isolada
            </h1>
            <p className="text-sm text-muted-foreground">
              {selectedClientId ? `Cliente selecionado` : 'Nenhum cliente selecionado'} | 
              Período: {periodOptions.find(p => p.value === selectedPeriod)?.label}
            </p>
          </div>

          <OrganicFunnel key={refreshKey} clientId={selectedClientId} />
        </div>
      </div>
    </div>
  );
};

export default FunnelPreview;
