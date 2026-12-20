// One definition per metric. Tables, rankings, charts and highlighting all read from here.
import { formatMoney, formatMoneyAxis, formatPercent, formatPercentAxis, formatRatio } from './format.ts'
import type { CompanySummary, FinancialYear } from './types.ts'

export type MetricKey =
  | 'estimatedMarketCap'
  | 'revenue'
  | 'netIncome'
  | 'netMargin'
  | 'grossMargin'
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
  /** The explanation that opens when the metric name is clicked, and on the Rankings page */
  meaning: string
  /** How the value is calculated, with the column names of fundamentals.csv */
  formula: string
  howToRead: string
}

export const METRIC_GROUPS: { key: MetricGroup; label: string }[] = [
  { key: 'size', label: 'Size' },
  { key: 'performance', label: 'Performance' },
  { key: 'valuation', label: 'Valuation' },
]

// In group order; tables show the metrics in this order.
export const METRICS: Metric[] = [
  {
    key: 'estimatedMarketCap',
    label: 'Market cap (est.)',
    kind: 'money',
    group: 'size',
    direction: 0,
    meaning:
      'What the stock market valued the whole company at, at the end of the fiscal year. Estimated, because the share count is an average for the year.',
    formula: 'Estimated Shares Outstanding × valuation price (unadjusted close on the last trading day up to the period end)',
    howToRead: 'Shows size, not quality: bigger is neither better nor worse.',
  },
  {
    key: 'revenue',
    label: 'Revenue',
    kind: 'money',
    group: 'size',
    direction: 0,
    meaning: 'Total sales in the fiscal year, the "top line".',
    formula: 'Total Revenue',
    howToRead: 'Shows size. Watch how it changes over the years.',
  },
  {
    key: 'netIncome',
    label: 'Net income',
    kind: 'money',
    group: 'size',
    direction: 0,
    meaning: 'Profit after all costs, interest and taxes, the "bottom line".',
    formula: 'Net Income',
    howToRead: 'Shows size. Can jump because of one-time gains, for example Pfizer in FY2013.',
  },
  {
    key: 'freeCashFlow',
    label: 'Free cash flow',
    kind: 'money',
    group: 'size',
    direction: 0,
    meaning: 'Cash left after paying for equipment and buildings.',
    formula: 'Net Cash Flow-Operating + Capital Expenditures (capital expenditures are negative in the data)',
    howToRead: 'An amount, so it mostly shows size. Negative means the company spent more on investments than it earned in cash.',
  },
  {
    key: 'netMargin',
    label: 'Net margin',
    kind: 'percent',
    group: 'performance',
    direction: 1,
    meaning: 'How many cents of profit each dollar of sales produced.',
    formula: 'Net Income ÷ Total Revenue',
    howToRead: 'Higher is better. Compare companies in the same sector, because margins differ a lot between industries.',
  },
  {
    key: 'grossMargin',
    label: 'Gross margin',
    kind: 'percent',
    group: 'performance',
    direction: 1,
    meaning: 'How many cents of each dollar of sales are left after the direct costs of the products sold.',
    formula: 'Gross Profit ÷ Total Revenue',
    howToRead: 'Higher is better: more room to pay for research, marketing and administration. Compare within a sector.',
  },
  {
    key: 'roe',
    label: 'Return on equity',
    kind: 'percent',
    group: 'performance',
    direction: 1,
    meaning: "Profit relative to the shareholders' capital on the balance sheet.",
    formula: 'Net Income ÷ Total Equity',
    howToRead: 'Higher is better, but share buybacks or high debt can push it up.',
  },
  {
    key: 'revenueGrowth',
    label: 'Revenue growth',
    kind: 'growth',
    group: 'performance',
    direction: 1,
    meaning: 'Change in sales compared with the previous fiscal year.',
    formula: "Total Revenue ÷ previous year's Total Revenue − 1",
    howToRead: "Higher is better. N/A in each company's first year in the data.",
  },
  {
    key: 'currentRatio',
    label: 'Current ratio',
    kind: 'ratio',
    group: 'performance',
    direction: 1,
    meaning: 'Whether short-term assets cover the bills that are due within a year.',
    formula: 'Total Current Assets ÷ Total Current Liabilities',
    howToRead: 'Higher is better: above 1, the short-term assets cover the bills of the next year.',
  },
  {
    key: 'debtToEquity',
    label: 'Debt-to-equity',
    kind: 'ratio',
    group: 'performance',
    direction: -1,
    meaning: 'Borrowed money per dollar of equity.',
    formula: '(Long-Term Debt + Short-Term Debt / Current Portion of Long-Term Debt) ÷ Total Equity',
    howToRead: 'Lower is better: less borrowed money means less financial risk.',
  },
  {
    key: 'peRatio',
    label: 'P/E ratio',
    kind: 'ratio',
    group: 'valuation',
    direction: 0,
    meaning: 'How many dollars investors paid for one dollar of yearly profit.',
    formula: 'Valuation price ÷ Earnings Per Share',
    howToRead: 'Low can mean cheap or troubled, high can mean expensive or fast-growing. Compare with peers.',
  },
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

/**
 * The value of one metric in the newest fiscal year that has one, e.g. Intel's market cap: FY2016 is N/A,
 * so FY2015 is used. Null if no year has a value. `financialYears` must be sorted by year.
 */
export function latestValue(
  financialYears: FinancialYear[],
  key: MetricKey,
): { fiscalYear: number; value: number } | null {
  for (let i = financialYears.length - 1; i >= 0; i--) {
    const value = financialYears[i][key]
    if (value !== null) {
      return { fiscalYear: financialYears[i].fiscalYear, value }
    }
  }
  return null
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
