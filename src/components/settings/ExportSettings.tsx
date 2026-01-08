import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { useSettingsStore } from '@/stores/settingsStore';

export const ExportSettings = () => {
  const { settings, updateSettings } = useSettingsStore();

  const availableFormats = ['PNG', 'CSV', 'XLSX', 'PDF'];

  const handleFormatToggle = (format: string, checked: boolean) => {
    const formats = checked
      ? [...settings.export.formats, format]
      : settings.export.formats.filter((f) => f !== format);
    updateSettings('export.formats', formats);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Formatos de Exportação</CardTitle>
          <CardDescription>
            Escolha quais formatos estarão disponíveis para exportação
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {availableFormats.map((format) => (
            <div key={format} className="flex items-center space-x-2">
              <Checkbox
                id={format}
                checked={settings.export.formats.includes(format)}
                onCheckedChange={(checked) =>
                  handleFormatToggle(format, checked as boolean)
                }
              />
              <Label htmlFor={format} className="cursor-pointer">
                {format}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Marca D'água</CardTitle>
          <CardDescription>
            Adicione uma marca d'água às exportações
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-border rounded-lg">
            <div>
              <Label>Habilitar Marca D'água</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Adiciona texto customizado aos exports
              </p>
            </div>
            <Switch
              checked={settings.export.watermark?.enabled || false}
              onCheckedChange={(checked) =>
                updateSettings('export.watermark', {
                  ...settings.export.watermark,
                  enabled: checked,
                })
              }
            />
          </div>

          {settings.export.watermark?.enabled && (
            <div>
              <Label>Texto da Marca D'água</Label>
              <Input
                value={settings.export.watermark.text || ''}
                onChange={(e) =>
                  updateSettings('export.watermark', {
                    ...settings.export.watermark,
                    text: e.target.value,
                  })
                }
                placeholder="Ex: Confidencial - Aurora Agency"
              />
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Exportações Agendadas</CardTitle>
          <CardDescription>
            Configure exportações automáticas em horários definidos
          </CardDescription>
        </CardHeader>
        <CardContent>
          {settings.export.schedules.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              Nenhuma exportação agendada. Configure exportações automáticas para receber 
              relatórios periodicamente.
            </div>
          ) : (
            <div className="space-y-3">
              {settings.export.schedules.map((schedule) => (
                <div key={schedule.id} className="p-4 border border-border rounded-lg">
                  <div className="text-sm font-medium">{schedule.cron}</div>
                  <div className="text-xs text-muted-foreground">
                    {schedule.recipients.join(', ')}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
