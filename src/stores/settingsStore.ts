import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface DataSource {
  id: string;
  name: string;
  enabled: boolean;
  token?: string;
  schedule: string;
  windowMonths: number;
  status?: 'connected' | 'disconnected';
}

export interface Webhook {
  id: string;
  url: string;
  events: string[];
}

export interface MetricDefinition {
  key: string;
  name: string;
  unit: '%' | '#' | 'currency';
  aggregation: 'avg' | 'sum' | 'median' | 'unique';
  actualPath: string;
  forecastSource: string;
  missingPolicy: 'skip' | 'interpolate' | 'zero';
  thresholds?: { good: number; warn: number; bad: number };
}

export interface ThresholdAlert {
  metric: string;
  op: '>' | '<' | '≥' | '≤';
  value: number;
}

export interface ExportSchedule {
  id: string;
  cron: string;
  recipients: string[];
  templateId: string;
}

export interface UserRole {
  userId: string;
  email: string;
  role: 'admin' | 'analyst' | 'viewer';
}

export interface Settings {
  general: {
    timezone: string;
    locale: string;
    currency: string;
    fiscalYearStartMonth: number;
    rangePresets: string[];
    weekStart: 'Mon' | 'Sun';
    refresh: { preset: '15m' | '1h' | '6h' | 'daily'; at?: string };
  };
  data: {
    sources: DataSource[];
    webhooks: Webhook[];
    retention: { rawMonths: number; aggMonths: number };
  };
  metrics: {
    horizonMonthsAhead: number;
    enforceYearCoverage: boolean;
    backfillForecastPast: boolean;
    catalog: MetricDefinition[];
  };
  charts: {
    domainMode: 'year' | 'auto' | 'custom';
    customStart?: string;
    customEnd?: string;
    ticks: { months: boolean; daysInCurrentMonth: boolean };
    styles: { actual: { smooth: boolean }; forecast: { dashed: boolean } };
    legend: 'top-right' | 'top-left' | 'bottom';
    palette: 'default' | 'cool' | 'warm' | 'custom';
  };
  alerts: {
    anomalies: { enabled: boolean; sensitivity: 'low' | 'med' | 'high' };
    thresholds: ThresholdAlert[];
    channels: { email: boolean; slack: boolean; webhook: boolean };
    digest: 'off' | 'daily' | 'weekly';
    quietHours?: { start: string; end: string };
  };
  roles: UserRole[];
  appearance: {
    theme: 'light' | 'dark' | 'system';
    density: 'compact' | 'comfortable';
    font: 'sm' | 'base' | 'lg';
    a11y: { reducedMotion: boolean; highContrast: boolean; focusVisible: boolean };
  };
  export: {
    formats: string[];
    watermark?: { enabled: boolean; text?: string };
    schedules: ExportSchedule[];
  };
  advanced: {
    cacheTTLsec: number;
    recompute: 'incremental' | 'full-scheduled';
    audit?: boolean;
  };
}

interface SettingsState {
  settings: Settings;
  dirtyFields: Set<string>;
  updateSettings: (path: string, value: any) => void;
  markDirty: (field: string) => void;
  clearDirty: () => void;
  resetToDefaults: () => void;
}

const defaultSettings: Settings = {
  general: {
    timezone: 'America/Sao_Paulo',
    locale: 'pt-BR',
    currency: 'BRL',
    fiscalYearStartMonth: 1,
    rangePresets: ['YTD', 'MTD', 'Last 3 months', 'Last 6 months', 'Last 12 months'],
    weekStart: 'Mon',
    refresh: { preset: '1h' },
  },
  data: {
    sources: [],
    webhooks: [],
    retention: { rawMonths: 24, aggMonths: 60 },
  },
  metrics: {
    horizonMonthsAhead: 2,
    enforceYearCoverage: true,
    backfillForecastPast: true,
    catalog: [
      {
        key: 'engagement_rate',
        name: 'Taxa de Engajamento',
        unit: '%',
        aggregation: 'avg',
        actualPath: 'engagement_rate_actual',
        forecastSource: 'linear_trend',
        missingPolicy: 'interpolate',
        thresholds: { good: 0.05, warn: 0.03, bad: 0.02 },
      },
      {
        key: 'reach',
        name: 'Alcance Total',
        unit: '#',
        aggregation: 'sum',
        actualPath: 'reach_actual',
        forecastSource: 'linear_trend',
        missingPolicy: 'skip',
      },
    ],
  },
  charts: {
    domainMode: 'year',
    ticks: { months: true, daysInCurrentMonth: true },
    styles: { actual: { smooth: false }, forecast: { dashed: true } },
    legend: 'top-right',
    palette: 'default',
  },
  alerts: {
    anomalies: { enabled: false, sensitivity: 'med' },
    thresholds: [],
    channels: { email: false, slack: false, webhook: false },
    digest: 'off',
  },
  roles: [],
  appearance: {
    theme: 'dark',
    density: 'comfortable',
    font: 'base',
    a11y: { reducedMotion: false, highContrast: false, focusVisible: true },
  },
  export: {
    formats: ['PNG', 'CSV', 'XLSX'],
    schedules: [],
  },
  advanced: {
    cacheTTLsec: 3600,
    recompute: 'incremental',
    audit: true,
  },
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      dirtyFields: new Set(),
      updateSettings: (path: string, value: any) =>
        set((state) => {
          const keys = path.split('.');
          const newSettings = JSON.parse(JSON.stringify(state.settings));
          let current = newSettings;
          
          for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]];
          }
          current[keys[keys.length - 1]] = value;
          
          return {
            settings: newSettings,
            dirtyFields: new Set([...state.dirtyFields, path]),
          };
        }),
      markDirty: (field: string) =>
        set((state) => ({
          dirtyFields: new Set([...state.dirtyFields, field]),
        })),
      clearDirty: () => set({ dirtyFields: new Set() }),
      resetToDefaults: () => set({ settings: defaultSettings, dirtyFields: new Set() }),
    }),
    {
      name: 'aurora-settings',
    }
  )
);
