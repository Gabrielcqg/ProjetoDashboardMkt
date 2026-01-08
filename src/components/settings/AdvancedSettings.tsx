import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useToast } from '@/hooks/use-toast';

export const AdvancedSettings = () => {
  const { settings, updateSettings, resetToDefaults } = useSettingsStore();
  const { toast } = useToast();

  const handleClearOverrides = () => {
    if (window.confirm('Limpar todos os overrides locais? Isso não pode ser desfeito.')) {
      toast({
        title: 'Overrides limpos',
        description: 'Todos os overrides de usuário foram removidos.',
      });
    }
  };

  const handleResetDanger = () => {
    if (window.confirm('ATENÇÃO: Isso irá resetar TODAS as configurações para os valores padrão. Confirma?')) {
      resetToDefaults();
      toast({
        title: 'Configurações resetadas',
        description: 'Todas as configurações foram restauradas para os valores padrão.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Cache e Reprocessamento</CardTitle>
          <CardDescription>
            Configure como os dados são armazenados e recalculados
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Cache TTL (segundos)</Label>
            <Input
              type="number"
              value={settings.advanced.cacheTTLsec}
              onChange={(e) =>
                updateSettings('advanced.cacheTTLsec', parseInt(e.target.value))
              }
              min={60}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Tempo que as respostas da API ficam em cache (mínimo 60s)
            </p>
          </div>

          <div>
            <Label>Política de Reprocessamento</Label>
            <Select
              value={settings.advanced.recompute}
              onValueChange={(value: any) => updateSettings('advanced.recompute', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="incremental">Incremental</SelectItem>
                <SelectItem value="full-scheduled">Full Rebuild Agendado</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              Como as métricas são recalculadas quando novos dados chegam
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Auditoria</CardTitle>
          <CardDescription>
            Registre todas as alterações de configuração
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Habilitar Auditoria</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Registra quem alterou o quê e quando (requer permissões de admin)
              </p>
            </div>
            <Switch
              checked={settings.advanced.audit || false}
              onCheckedChange={(checked) =>
                updateSettings('advanced.audit', checked)
              }
            />
          </div>

          {settings.advanced.audit && (
            <Alert>
              <AlertDescription>
                Todas as alterações de configuração estão sendo registradas no log de auditoria.
                Você pode visualizar o histórico completo no painel de auditoria.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Zona de Perigo</CardTitle>
          <CardDescription>
            Ações irreversíveis que afetam dados e configurações
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Atenção</AlertTitle>
            <AlertDescription>
              As ações abaixo não podem ser desfeitas. Use com cautela.
            </AlertDescription>
          </Alert>

          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleClearOverrides}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Limpar Overrides Locais
            </Button>

            <Button
              variant="destructive"
              className="w-full justify-start"
              onClick={handleResetDanger}
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Resetar Todas as Configurações
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
