import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useSettingsStore } from '@/stores/settingsStore';
import { useToast } from '@/hooks/use-toast';
import { Plus, Trash2, TestTube, CheckCircle, XCircle } from 'lucide-react';
import { useState } from 'react';

export const DataSettings = () => {
  const { settings, updateSettings } = useSettingsStore();
  const { toast } = useToast();
  const [testingSource, setTestingSource] = useState<string | null>(null);

  const handleTestConnection = async (sourceId: string) => {
    setTestingSource(sourceId);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));
    
    const sources = settings.data.sources.map((s) =>
      s.id === sourceId ? { ...s, status: 'connected' as const } : s
    );
    updateSettings('data.sources', sources);
    setTestingSource(null);
    
    toast({
      title: 'Conexão testada',
      description: 'A fonte de dados está conectada com sucesso.',
    });
  };

  const handleAddSource = () => {
    const newSource = {
      id: `source-${Date.now()}`,
      name: 'Nova Fonte',
      enabled: false,
      schedule: '0 */1 * * *',
      windowMonths: 24,
      status: 'disconnected' as const,
    };
    updateSettings('data.sources', [...settings.data.sources, newSource]);
  };

  const handleRemoveSource = (id: string) => {
    const sources = settings.data.sources.filter((s) => s.id !== id);
    updateSettings('data.sources', sources);
    toast({
      title: 'Fonte removida',
      description: 'A fonte de dados foi removida.',
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Fontes de Dados</CardTitle>
              <CardDescription>
                Gerencie conexões com APIs externas e integrações
              </CardDescription>
            </div>
            <Button onClick={handleAddSource} size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Fonte
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {settings.data.sources.map((source, index) => (
              <div
                key={source.id}
                className="p-4 border border-border rounded-lg space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Input
                      value={source.name}
                      onChange={(e) => {
                        const sources = [...settings.data.sources];
                        sources[index].name = e.target.value;
                        updateSettings('data.sources', sources);
                      }}
                      className="w-48"
                    />
                    <Badge variant={source.status === 'connected' ? 'default' : 'secondary'}>
                      {source.status === 'connected' ? (
                        <>
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Conectado
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3 mr-1" />
                          Desconectado
                        </>
                      )}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveSource(source.id)}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">API Token</Label>
                    <Input
                      type="password"
                      value={source.token || ''}
                      onChange={(e) => {
                        const sources = [...settings.data.sources];
                        sources[index].token = e.target.value;
                        updateSettings('data.sources', sources);
                      }}
                      placeholder="•••••••••••••"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Schedule (Cron)</Label>
                    <Input
                      value={source.schedule}
                      onChange={(e) => {
                        const sources = [...settings.data.sources];
                        sources[index].schedule = e.target.value;
                        updateSettings('data.sources', sources);
                      }}
                      placeholder="0 */1 * * *"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Janela (meses)</Label>
                    <Input
                      type="number"
                      value={source.windowMonths}
                      onChange={(e) => {
                        const sources = [...settings.data.sources];
                        sources[index].windowMonths = parseInt(e.target.value);
                        updateSettings('data.sources', sources);
                      }}
                    />
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleTestConnection(source.id)}
                  disabled={testingSource === source.id}
                >
                  <TestTube className="w-4 h-4 mr-2" />
                  {testingSource === source.id ? 'Testando...' : 'Testar Conexão'}
                </Button>
              </div>
            ))}

            {settings.data.sources.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                Nenhuma fonte de dados configurada. Clique em "Adicionar Fonte" para começar.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Retenção de Dados</CardTitle>
          <CardDescription>
            Configure por quanto tempo os dados devem ser mantidos
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Dados Brutos (meses)</Label>
              <Input
                type="number"
                value={settings.data.retention.rawMonths}
                onChange={(e) =>
                  updateSettings('data.retention.rawMonths', parseInt(e.target.value))
                }
                min={1}
                max={120}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Dados detalhados não agregados
              </p>
            </div>
            <div>
              <Label>Dados Agregados (meses)</Label>
              <Input
                type="number"
                value={settings.data.retention.aggMonths}
                onChange={(e) =>
                  updateSettings('data.retention.aggMonths', parseInt(e.target.value))
                }
                min={1}
                max={240}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Dados consolidados e sumarizados
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
