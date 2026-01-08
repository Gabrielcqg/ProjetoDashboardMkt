import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useSettingsStore } from '@/stores/settingsStore';

export const AppearanceSettings = () => {
  const { settings, updateSettings } = useSettingsStore();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Tema e Densidade</CardTitle>
          <CardDescription>
            Configure a aparência visual do dashboard
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Tema</Label>
            <Select
              value={settings.appearance.theme}
              onValueChange={(value: any) => updateSettings('appearance.theme', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Claro</SelectItem>
                <SelectItem value="dark">Escuro</SelectItem>
                <SelectItem value="system">Sistema</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label>Densidade</Label>
            <Select
              value={settings.appearance.density}
              onValueChange={(value: any) => updateSettings('appearance.density', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="compact">Compacto</SelectItem>
                <SelectItem value="comfortable">Confortável</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">
              Controla o espaçamento entre elementos
            </p>
          </div>

          <div>
            <Label>Tamanho da Fonte</Label>
            <Select
              value={settings.appearance.font}
              onValueChange={(value: any) => updateSettings('appearance.font', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="sm">Pequena</SelectItem>
                <SelectItem value="base">Média</SelectItem>
                <SelectItem value="lg">Grande</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Acessibilidade</CardTitle>
          <CardDescription>
            Configure opções para melhorar a acessibilidade
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Movimento Reduzido</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Desabilita animações e transições
              </p>
            </div>
            <Switch
              checked={settings.appearance.a11y.reducedMotion}
              onCheckedChange={(checked) =>
                updateSettings('appearance.a11y.reducedMotion', checked)
              }
            />
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Alto Contraste</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Aumenta o contraste entre cores
              </p>
            </div>
            <Switch
              checked={settings.appearance.a11y.highContrast}
              onCheckedChange={(checked) =>
                updateSettings('appearance.a11y.highContrast', checked)
              }
            />
          </div>

          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Indicadores de Foco Visíveis</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Sempre mostra bordas de foco para navegação por teclado
              </p>
            </div>
            <Switch
              checked={settings.appearance.a11y.focusVisible}
              onCheckedChange={(checked) =>
                updateSettings('appearance.a11y.focusVisible', checked)
              }
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
