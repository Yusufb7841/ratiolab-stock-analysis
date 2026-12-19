// One definition per metric. Tables, rankings, charts and highlighting all read from here.
import { formatMoney, formatPercent, formatRatio } from './format.ts'
import type { CompanySummary } from './types.ts'

export type MetricKey =
  | 'estimatedMarketCap'
  | 'revenue'
  | 'netIncome'
  | 'netMargin'
  | 'roe'
  | 'currentRatio'
  | 'debtToEquity'
  | 'peRatio'
  | 'freeCashFlow'
  | 'revenueGrowth'

export type MetricKind = 'money' | 'percent' | 'growth' | 'ratio'

export interface Metric {
  key: MetricKey
  label: string
  kind: MetricKind
  /** 1 = higher is better, -1 = lower is better, 0 = no better direction */
  direction: 1 | -1 | 0
}

export const METRICS: Metric[] = [
  { key: 'estimatedMarketCap', label: 'Market cap (est.)', kind: 'money', direction: 0 },
  { key: 'revenue', label: 'Revenue', kind: 'money', direction: 0 },
  { key: 'netIncome', label: 'Net income', kind: 'money', direction: 0 },
  { key: 'netMargin', label: 'Net margin', kind: 'percent', direction: 1 },
  { key: 'roe', label: 'Return on equity', kind: 'percent', direction: 1 },
  { key: 'currentRatio', label: 'Current ratio', kind: 'ratio', direction: 1 },
  { key: 'debtToEquity', label: 'Debt-to-equity', kind: 'ratio', direction: -1 },
  { key: 'peRatio', label: 'P/E ratio', kind: 'ratio', direction: 0 },
  { key: 'freeCashFlow', label: 'Free cash flow', kind: 'money', direction: 1 },
  { key: 'revenueGrowth', label: 'Revenue growth', kind: 'growth', direction: 1 },
]

/** The fiscal years that all 10 companies have. */
export const FISCAL_YEARS = [2013, 2014, 2015]
export const DEFAULT_FISCAL_YEAR = 2015

export function getMetric(key: MetricKey): Metric {
  const metric = METRICS.find((m) => m.key === key)
  if (!metric) {
    throw new Error(`Unknown metric: ${key}`)
  }
  return metric
}

/** The value of one metric for one company and fiscal year, or null if there is none. */
export function metricValue(company: CompanySummary, fiscalYear: number, key: MetricKey): number | null {
  const year = company.financialYears.find((y) => y.fiscalYear === fiscalYear)
  return year ? year[key] : null
}

export function formatMetric(kind: MetricKind, value: number | null): string {
  switch (kind) {
    case 'money':
      return formatMoney(value)
    case 'percent':
      return formatPercent(value)
    case 'growth':
      return formatPercent(value, true)
    case 'ratio':
      return formatRatio(value)
  }
}
