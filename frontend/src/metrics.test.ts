import { describe, expect, it } from 'vitest'
import { formatMetric, METRICS, metricValue } from './metrics.ts'
import type { CompanySummary, FinancialYear } from './types.ts'

// A fiscal year with every value empty; the tests fill in only what they need.
const emptyYear: FinancialYear = {
  fiscalYear: 0, periodEnd: '', revenue: null, netIncome: null, totalAssets: null, totalLiabilities: null,
  totalEquity: null, operatingCashFlow: null, freeCashFlow: null, estimatedMarketCap: null, netMargin: null, roe: null,
  currentRatio: null, debtToEquity: null, peRatio: null, revenueGrowth: null, currentAssets: null, currentLiabilities: null,
  longTermDebt: null, shortTermDebt: null, capitalExpenditures: null, eps: null, estimatedShares: null,
  valuationPrice: null, valuationDate: null,
}

function year(fiscalYear: number, values: Partial<FinancialYear>): FinancialYear {
  return { ...emptyYear, fiscalYear, ...values }
}

const apple: CompanySummary = {
  ticker: 'AAPL',
  name: 'Apple Inc.',
  sector: 'Information Technology',
  subIndustry: 'Computer Hardware',
  financialYears: [year(2014, { netMargin: 0.2161 }), year(2015, { netMargin: 0.22845773698735639, peRatio: null })],
}

describe('metrics', () => {
  it('defines each of the 10 metrics once', () => {
    expect(METRICS).toHaveLength(10)
    expect(new Set(METRICS.map((m) => m.key)).size).toBe(10)
  })

  it('finds the value for the selected fiscal year', () => {
    expect(metricValue(apple, 2015, 'netMargin')).toBe(0.22845773698735639)
    expect(metricValue(apple, 2014, 'netMargin')).toBe(0.2161)
  })

  it('returns null for a missing value or a missing fiscal year', () => {
    expect(metricValue(apple, 2015, 'peRatio')).toBeNull()
    expect(metricValue(apple, 2012, 'netMargin')).toBeNull()
  })

  it('formats each kind of metric', () => {
    expect(formatMetric('money', 233_715_000_000)).toBe('$233.7B')
    expect(formatMetric('percent', 0.22845773698735639)).toBe('22.8%')
    expect(formatMetric('growth', 0.27856341803659834)).toBe('+27.9%')
    expect(formatMetric('ratio', 12.360991271551725)).toBe('12.36')
    expect(formatMetric('ratio', null)).toBe('N/A')
  })
})
