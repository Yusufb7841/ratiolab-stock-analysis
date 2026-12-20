// One definition per metric. Tables, rankings, charts and highlighting all read from here.
import { formatMoney, formatMoneyAxis, formatPercent, formatPercentAxis, formatRatio } from './format.ts'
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

/** Size: amounts in USD. Performance: ratios with a clear better direction. Valuation: the P/E ratio. */
export type MetricGroup = 'size' | 'performance' | 'valuation'

export interface Metric {
  key: MetricKey
  label: string
  kind: MetricKind
  group: MetricGroup
  /**
   * 1 = higher is better, -1 = lower is better, 0 = no better direction.
   * Only performance metrics have a direction: amounts mostly show the size of a company,
   * and a low or high P/E can mean good or bad.
   */
  direction: 1 | -1 | 0
}

export const METRIC_GROUPS: { key: MetricGroup; label: string }[] = [
  { key: 'size', label: 'Size' },
  { key: 'performance', label: 'Performance' },
  { key: 'valuation', label: 'Valuation' },
]

// In group order; tables show the metrics in this order.
export const METRICS: Metric[] = [
  { key: 'estimatedMarketCap', label: 'Market cap (est.)', kind: 'money', group: 'size', direction: 0 },
  { key: 'revenue', label: 'Revenue', kind: 'money', group: 'size', direction: 0 },
  { key: 'netIncome', label: 'Net income', kind: 'money', group: 'size', direction: 0 },
  { key: 'freeCashFlow', label: 'Free cash flow', kind: 'money', group: 'size', direction: 0 },
  { key: 'netMargin', label: 'Net margin', kind: 'percent', group: 'performance', direction: 1 },
  { key: 'roe', label: 'Return on equity', kind: 'percent', group: 'performance', direction: 1 },
  { key: 'revenueGrowth', label: 'Revenue growth', kind: 'growth', group: 'performance', direction: 1 },
  { key: 'currentRatio', label: 'Current ratio', kind: 'ratio', group: 'performance', direction: 1 },
  { key: 'debtToEquity', label: 'Debt-to-equity', kind: 'ratio', group: 'performance', direction: -1 },
  { key: 'peRatio', label: 'P/E ratio', kind: 'ratio', group: 'valuation', direction: 0 },
]

/** The metrics of one group, in table order. */
export function metricsInGroup(group: MetricGroup): Metric[] {
  return METRICS.filter((metric) => metric.group === group)
}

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

/** Short label for a chart axis, matching the metric's kind: "$100B", "20%", "+10%", "1.5". */
export function formatMetricAxis(kind: MetricKind, value: number): string {
  switch (kind) {
    case 'money':
      return formatMoneyAxis(value)
    case 'percent':
      return formatPercentAxis(value)
    case 'growth':
      return formatPercentAxis(value, true)
    case 'ratio':
      return String(value)
  }
}
