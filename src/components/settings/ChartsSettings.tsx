import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSettingsStore } from '@/stores/settingsStore';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Info } from 'lucide-react';

export const ChartsSettings = () => {
  const { settings, updateSettings } = useSettingsStore();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Domínio do Eixo de Tempo</CardTitle>
          <CardDescription>
            Configure como o eixo X (tempo) é exibido nos gráficos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label>Modo de Domínio</Label>
            <Select
              value={settings.charts.domainMode}
              onValueChange={(value: any) => updateSettings('charts.domainMode', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="year">Ano Completo (Jan→Dez)</SelectItem>
                <SelectItem value="auto">Automático (min/max dos dados)</SelectItem>
                <SelectItem value="custom">Customizado</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              Define os limites do gráfico no eixo temporal
            </p>
          </div>

          {settings.charts.domainMode === 'custom' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Data Inicial</Label>
                <Input
                  type="date"
                  value={settings.charts.customStart || ''}
                  onChange={(e) => updateSettings('charts.customStart', e.target.value)}
                />
              </div>
              <div>
                <Label>Data Final</Label>
                <Input
                  type="date"
                  value={settings.charts.customEnd || ''}
                  onChange={(e) => updateSettings('charts.customEnd', e.target.value)}
                />
              </div>
            </div>
          )}

          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              {settings.charts.domainMode === 'year' && (
                <>
                  O gráfico sempre exibirá Jan 1 → Dez 31 do ano selecionado, sem espaço vazio à direita. 
                  A linha de previsão será visível para todo o período.
                </>
              )}
              {settings.charts.domainMode === 'auto' && (
                <>
                  O gráfico se ajustará automaticamente aos dados disponíveis, do primeiro ao último ponto.
                </>
              )}
              {settings.charts.domainMode === 'custom' && (
                <>
                  Você define manualmente o período exato a ser exibido no gráfico.
                </>
              )}
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Ticks e Marcações</CardTitle>
          <CardDescription>
            Configure a densidade de marcações nos eixos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Mostrar Ticks de Mês</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Exibe marcações para cada mês (MMM/AA)
              </p>
            </div>
            <Switch
              checked={settings.charts.ticks.months}
              onCheckedChange={(checked) =>
                updateSettings('charts.ticks.months', checked)
              }
            />
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Ticks de Dia no Mês Atual</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Quando o espaço permitir, mostra marcações diárias no mês corrente
              </p>
            </div>
            <Switch
              checked={settings.charts.ticks.daysInCurrentMonth}
              onCheckedChange={(checked) =>
                updateSettings('charts.ticks.daysInCurrentMonth', checked)
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Estilos de Linha</CardTitle>
          <CardDescription>
            Configure a aparência das linhas de dados reais e previstos
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Suavização da Linha Real</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Aplica interpolação monotônica à linha de dados reais
              </p>
            </div>
            <Switch
              checked={settings.charts.styles.actual.smooth}
              onCheckedChange={(checked) =>
                updateSettings('charts.styles.actual.smooth', checked)
              }
            />
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Linha de Previsão Tracejada</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Exibe a previsão com linha tracejada por todo o domínio
              </p>
            </div>
            <Switch
              checked={settings.charts.styles.forecast.dashed}
              onCheckedChange={(checked) =>
                updateSettings('charts.styles.forecast.dashed', checked)
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Legenda e Paleta</CardTitle>
          <CardDescription>
            Configure a posição da legenda e esquema de cores
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Posição da Legenda</Label>
            <Select
              value={settings.charts.legend}
              onValueChange={(value: any) => updateSettings('charts.legend', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="top-right">Superior Direita</SelectItem>
                <SelectItem value="top-left">Superior Esquerda</SelectItem>
                <SelectItem value="bottom">Inferior</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Paleta de Cores</Label>
            <Select
              value={settings.charts.palette}
              onValueChange={(value: any) => updateSettings('charts.palette', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Padrão (Aurora)</SelectItem>
                <SelectItem value="cool">Tons Frios</SelectItem>
                <SelectItem value="warm">Tons Quentes</SelectItem>
                <SelectItem value="custom">Customizada</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
