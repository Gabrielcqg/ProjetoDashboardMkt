import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSettingsStore } from '@/stores/settingsStore';

export const MetricsSettings = () => {
  const { settings, updateSettings } = useSettingsStore();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Configurações de Previsão</CardTitle>
          <CardDescription>
            Configure como as previsões são calculadas e exibidas
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Horizonte de Previsão (meses à frente)</Label>
              <Input
                type="number"
                value={settings.metrics.horizonMonthsAhead}
                onChange={(e) =>
                  updateSettings('metrics.horizonMonthsAhead', parseInt(e.target.value))
                }
                min={0}
                max={6}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Quantos meses além do último dado real serão previstos
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Forçar Cobertura Anual (Jan→Dez)</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Garante que a previsão apareça para o ano inteiro
              </p>
            </div>
            <Switch
              checked={settings.metrics.enforceYearCoverage}
              onCheckedChange={(checked) =>
                updateSettings('metrics.enforceYearCoverage', checked)
              }
            />
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Preencher Previsão para Meses Passados</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Se habilitado, mostra linha de previsão mesmo para meses históricos
              </p>
            </div>
            <Switch
              checked={settings.metrics.backfillForecastPast}
              onCheckedChange={(checked) =>
                updateSettings('metrics.backfillForecastPast', checked)
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Catálogo de Métricas</CardTitle>
          <CardDescription>
            Defina como cada métrica é calculada e exibida
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {settings.metrics.catalog.map((metric, index) => (
              <div
                key={metric.key}
                className="p-4 border border-border rounded-lg space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">{metric.name}</h4>
                    <p className="text-xs text-muted-foreground">{metric.key}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Unidade</Label>
                    <Select
                      value={metric.unit}
                      onValueChange={(value: any) => {
                        const catalog = [...settings.metrics.catalog];
                        catalog[index].unit = value;
                        updateSettings('metrics.catalog', catalog);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="%">Porcentagem (%)</SelectItem>
                        <SelectItem value="#">Número (#)</SelectItem>
                        <SelectItem value="currency">Moeda</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-xs text-muted-foreground">Agregação</Label>
                    <Select
                      value={metric.aggregation}
                      onValueChange={(value: any) => {
                        const catalog = [...settings.metrics.catalog];
                        catalog[index].aggregation = value;
                        updateSettings('metrics.catalog', catalog);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="avg">Média</SelectItem>
                        <SelectItem value="sum">Soma</SelectItem>
                        <SelectItem value="median">Mediana</SelectItem>
                        <SelectItem value="unique">Único</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-xs text-muted-foreground">Dados Faltantes</Label>
                    <Select
                      value={metric.missingPolicy}
                      onValueChange={(value: any) => {
                        const catalog = [...settings.metrics.catalog];
                        catalog[index].missingPolicy = value;
                        updateSettings('metrics.catalog', catalog);
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="skip">Pular</SelectItem>
                        <SelectItem value="interpolate">Interpolar</SelectItem>
                        <SelectItem value="zero">Zero</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {metric.thresholds && (
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <Label className="text-xs text-success">Bom (≥)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={metric.thresholds.good}
                        onChange={(e) => {
                          const catalog = [...settings.metrics.catalog];
                          catalog[index].thresholds!.good = parseFloat(e.target.value);
                          updateSettings('metrics.catalog', catalog);
                        }}
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-warning">Atenção (≥)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={metric.thresholds.warn}
                        onChange={(e) => {
                          const catalog = [...settings.metrics.catalog];
                          catalog[index].thresholds!.warn = parseFloat(e.target.value);
                          updateSettings('metrics.catalog', catalog);
                        }}
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-destructive">Ruim (&lt;)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={metric.thresholds.bad}
                        onChange={(e) => {
                          const catalog = [...settings.metrics.catalog];
                          catalog[index].thresholds!.bad = parseFloat(e.target.value);
                          updateSettings('metrics.catalog', catalog);
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
