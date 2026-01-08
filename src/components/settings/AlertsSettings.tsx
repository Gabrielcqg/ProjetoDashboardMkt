import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';

export const AlertsSettings = () => {
  const { settings, updateSettings } = useSettingsStore();
  const hasAlerts = settings.alerts.anomalies.enabled || settings.alerts.thresholds.length > 0;
  const hasChannels = settings.alerts.channels.email || settings.alerts.channels.slack || settings.alerts.channels.webhook;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Detecção de Anomalias</CardTitle>
          <CardDescription>
            Configure alertas automáticos para padrões incomuns nos dados
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Habilitar Detecção de Anomalias</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Usa ML para detectar comportamentos atípicos nas métricas
              </p>
            </div>
            <Switch
              checked={settings.alerts.anomalies.enabled}
              onCheckedChange={(checked) =>
                updateSettings('alerts.anomalies.enabled', checked)
              }
            />
          </div>

          {settings.alerts.anomalies.enabled && (
            <div>
              <Label>Sensibilidade</Label>
              <Select
                value={settings.alerts.anomalies.sensitivity}
                onValueChange={(value: any) =>
                  updateSettings('alerts.anomalies.sensitivity', value)
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Baixa (menos alertas)</SelectItem>
                  <SelectItem value="med">Média</SelectItem>
                  <SelectItem value="high">Alta (mais alertas)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Ajusta o quão sensível é a detecção de anomalias
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Canais de Entrega</CardTitle>
          <CardDescription>
            Escolha como você deseja receber notificações de alertas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Email</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Enviar alertas por email
              </p>
            </div>
            <Switch
              checked={settings.alerts.channels.email}
              onCheckedChange={(checked) =>
                updateSettings('alerts.channels.email', checked)
              }
            />
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Slack</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Enviar alertas para canal do Slack
              </p>
            </div>
            <Switch
              checked={settings.alerts.channels.slack}
              onCheckedChange={(checked) =>
                updateSettings('alerts.channels.slack', checked)
              }
            />
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Webhook</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Enviar alertas via webhook HTTP
              </p>
            </div>
            <Switch
              checked={settings.alerts.channels.webhook}
              onCheckedChange={(checked) =>
                updateSettings('alerts.channels.webhook', checked)
              }
            />
          </div>

          {hasAlerts && !hasChannels && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Você tem alertas habilitados mas nenhum canal de entrega configurado. 
                Habilite pelo menos um canal para receber notificações.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Resumo e Horários</CardTitle>
          <CardDescription>
            Configure resumos periódicos e horários de silêncio
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Resumo Diário/Semanal</Label>
            <Select
              value={settings.alerts.digest}
              onValueChange={(value: any) => updateSettings('alerts.digest', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="off">Desativado</SelectItem>
                <SelectItem value="daily">Diário (manhã)</SelectItem>
                <SelectItem value="weekly">Semanal (segunda-feira)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              Receba um resumo consolidado das métricas
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
