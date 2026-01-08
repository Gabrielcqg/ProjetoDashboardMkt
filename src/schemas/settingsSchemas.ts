import { z } from 'zod';

// General Settings Schema
export const generalSettingsSchema = z.object({
  timezone: z.string().min(1, 'Timezone é obrigatório'),
  locale: z.string().min(1, 'Locale é obrigatório'),
  currency: z.string().length(3, 'Código de moeda deve ter 3 caracteres'),
  fiscalYearStartMonth: z.number().min(1).max(12),
  rangePresets: z.array(z.string()).min(1, 'Pelo menos um preset é necessário'),
  weekStart: z.enum(['Mon', 'Sun']),
  refresh: z.object({
    preset: z.enum(['15m', '1h', '6h', 'daily']),
    at: z.string().optional(),
  }),
});

// Data Source Schema
export const dataSourceSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Nome é obrigatório'),
  enabled: z.boolean(),
  token: z.string().optional(),
  schedule: z.string().min(1, 'Schedule é obrigatório'),
  windowMonths: z.number().min(1).max(60),
  status: z.enum(['connected', 'disconnected']).optional(),
});

// Webhook Schema
export const webhookSchema = z.object({
  id: z.string(),
  url: z.string().url('URL inválida').startsWith('https://', 'Webhook deve usar HTTPS'),
  events: z.array(z.string()).min(1, 'Pelo menos um evento é necessário'),
});

// Data Settings Schema
export const dataSettingsSchema = z.object({
  sources: z.array(dataSourceSchema),
  webhooks: z.array(webhookSchema),
  retention: z.object({
    rawMonths: z.number().min(1).max(120),
    aggMonths: z.number().min(1).max(240),
  }),
});

// Metric Definition Schema
export const metricDefinitionSchema = z.object({
  key: z.string().min(1, 'Key é obrigatória'),
  name: z.string().min(1, 'Nome é obrigatório'),
  unit: z.enum(['%', '#', 'currency']),
  aggregation: z.enum(['avg', 'sum', 'median', 'unique']),
  actualPath: z.string().min(1, 'Path é obrigatório'),
  forecastSource: z.string().min(1, 'Fonte de forecast é obrigatória'),
  missingPolicy: z.enum(['skip', 'interpolate', 'zero']),
  thresholds: z.object({
    good: z.number(),
    warn: z.number(),
    bad: z.number(),
  }).optional(),
});

// Metrics Settings Schema
export const metricsSettingsSchema = z.object({
  horizonMonthsAhead: z.number().min(0).max(6),
  enforceYearCoverage: z.boolean(),
  backfillForecastPast: z.boolean(),
  catalog: z.array(metricDefinitionSchema),
});

// Charts Settings Schema
export const chartsSettingsSchema = z.object({
  domainMode: z.enum(['year', 'auto', 'custom']),
  customStart: z.string().optional(),
  customEnd: z.string().optional(),
  ticks: z.object({
    months: z.boolean(),
    daysInCurrentMonth: z.boolean(),
  }),
  styles: z.object({
    actual: z.object({ smooth: z.boolean() }),
    forecast: z.object({ dashed: z.boolean() }),
  }),
  legend: z.enum(['top-right', 'top-left', 'bottom']),
  palette: z.enum(['default', 'cool', 'warm', 'custom']),
}).refine((data) => {
  if (data.domainMode === 'custom') {
    return data.customStart && data.customEnd;
  }
  return true;
}, {
  message: 'Custom domain requer start e end',
  path: ['domainMode'],
});

// Alerts Settings Schema
export const alertsSettingsSchema = z.object({
  anomalies: z.object({
    enabled: z.boolean(),
    sensitivity: z.enum(['low', 'med', 'high']),
  }),
  thresholds: z.array(z.object({
    metric: z.string(),
    op: z.enum(['>', '<', '≥', '≤']),
    value: z.number(),
  })),
  channels: z.object({
    email: z.boolean(),
    slack: z.boolean(),
    webhook: z.boolean(),
  }),
  digest: z.enum(['off', 'daily', 'weekly']),
  quietHours: z.object({
    start: z.string(),
    end: z.string(),
  }).optional(),
}).refine((data) => {
  if (data.anomalies.enabled || data.thresholds.length > 0) {
    return data.channels.email || data.channels.slack || data.channels.webhook;
  }
  return true;
}, {
  message: 'Pelo menos um canal deve estar ativo se alertas estão habilitados',
  path: ['channels'],
});

// Appearance Settings Schema
export const appearanceSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']),
  density: z.enum(['compact', 'comfortable']),
  font: z.enum(['sm', 'base', 'lg']),
  a11y: z.object({
    reducedMotion: z.boolean(),
    highContrast: z.boolean(),
    focusVisible: z.boolean(),
  }),
});

// Export Settings Schema
export const exportSettingsSchema = z.object({
  formats: z.array(z.string()).min(1, 'Pelo menos um formato é necessário'),
  watermark: z.object({
    enabled: z.boolean(),
    text: z.string().optional(),
  }).optional(),
  schedules: z.array(z.object({
    id: z.string(),
    cron: z.string(),
    recipients: z.array(z.string().email()),
    templateId: z.string(),
  })),
});

// Advanced Settings Schema
export const advancedSettingsSchema = z.object({
  cacheTTLsec: z.number().min(60, 'Cache TTL mínimo é 60 segundos'),
  recompute: z.enum(['incremental', 'full-scheduled']),
  audit: z.boolean().optional(),
});

// Full Settings Schema
export const fullSettingsSchema = z.object({
  general: generalSettingsSchema,
  data: dataSettingsSchema,
  metrics: metricsSettingsSchema,
  charts: chartsSettingsSchema,
  alerts: alertsSettingsSchema,
  appearance: appearanceSettingsSchema,
  export: exportSettingsSchema,
  advanced: advancedSettingsSchema,
});
