import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Save, RotateCcw, Settings as SettingsIcon } from 'lucide-react';
import { useSettingsStore } from '@/stores/settingsStore';
import { useToast } from '@/hooks/use-toast';
import { GeneralSettings } from '@/components/settings/GeneralSettings';
import { DataSettings } from '@/components/settings/DataSettings';
import { MetricsSettings } from '@/components/settings/MetricsSettings';
import { ChartsSettings } from '@/components/settings/ChartsSettings';
import { AlertsSettings } from '@/components/settings/AlertsSettings';
import { AppearanceSettings } from '@/components/settings/AppearanceSettings';
import { ExportSettings } from '@/components/settings/ExportSettings';
import { AdvancedSettings } from '@/components/settings/AdvancedSettings';
import { useAuth } from '@/hooks/useAuth';

type Section = 
  | 'general' 
  | 'data' 
  | 'metrics' 
  | 'charts' 
  | 'alerts' 
  | 'appearance' 
  | 'export' 
  | 'advanced';

const Settings = () => {
  const [activeSection, setActiveSection] = useState<Section>('general');
  const { settings, dirtyFields, clearDirty, resetToDefaults } = useSettingsStore();
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const isAdmin = userProfile?.role === 'admin';

  const sections = [
    { id: 'general', label: 'Geral', icon: SettingsIcon },
    { id: 'data', label: 'Dados & Integrações', icon: SettingsIcon, adminOnly: false },
    { id: 'metrics', label: 'Métricas & Previsões', icon: SettingsIcon },
    { id: 'charts', label: 'Gráficos & Visualização', icon: SettingsIcon },
    { id: 'alerts', label: 'Notificações & Alertas', icon: SettingsIcon },
    { id: 'appearance', label: 'Aparência', icon: SettingsIcon },
    { id: 'export', label: 'Exportação', icon: SettingsIcon },
    { id: 'advanced', label: 'Avançado & Auditoria', icon: SettingsIcon, adminOnly: true },
  ];

  const handleSaveAll = async () => {
    try {
      // In a real app, this would call the API
      // await fetch('/api/settings', { method: 'PATCH', body: JSON.stringify(settings) });
      clearDirty();
      toast({
        title: 'Configurações salvas',
        description: 'Todas as alterações foram salvas com sucesso.',
      });
    } catch (error) {
      toast({
        title: 'Erro ao salvar',
        description: 'Ocorreu um erro ao salvar as configurações.',
        variant: 'destructive',
      });
    }
  };

  const handleReset = () => {
    if (window.confirm('Tem certeza que deseja resetar todas as configurações para os valores padrão?')) {
      resetToDefaults();
      toast({
        title: 'Configurações resetadas',
        description: 'Todas as configurações foram restauradas para os valores padrão.',
      });
    }
  };

  const hasDirtyFields = dirtyFields.size > 0;

  return (
    <DashboardLayout>
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Configurações</h1>
            <p className="text-muted-foreground">
              Configure como as métricas, previsões, gráficos e notificações se comportam
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleReset}
              disabled={!hasDirtyFields}
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Resetar Tudo
            </Button>
            <Button
              onClick={handleSaveAll}
              disabled={!hasDirtyFields}
              className="bg-primary hover:bg-primary/90"
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar Tudo
              {hasDirtyFields && (
                <span className="ml-2 px-2 py-0.5 text-xs bg-warning text-warning-foreground rounded-full">
                  {dirtyFields.size}
                </span>
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar Navigation */}
          <Card className="col-span-3 p-4 h-fit sticky top-6">
            <nav className="space-y-1">
              {sections.map((section) => {
                if (section.adminOnly && !isAdmin) return null;
                
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id as Section)}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive
                        ? 'bg-primary text-primary-foreground font-medium'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {section.label}
                  </button>
                );
              })}
            </nav>
          </Card>

          {/* Main Content */}
          <div className="col-span-9 space-y-6">
            {activeSection === 'general' && <GeneralSettings />}
            {activeSection === 'data' && <DataSettings />}
            {activeSection === 'metrics' && <MetricsSettings />}
            {activeSection === 'charts' && <ChartsSettings />}
            {activeSection === 'alerts' && <AlertsSettings />}
            {activeSection === 'appearance' && <AppearanceSettings />}
            {activeSection === 'export' && <ExportSettings />}
            {activeSection === 'advanced' && isAdmin && <AdvancedSettings />}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
