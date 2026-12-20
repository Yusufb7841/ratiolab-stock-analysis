import { describe, expect, it } from 'vitest'
import { formatMetric, formatMetricAxis, latestValue, METRIC_GROUPS, METRICS, metricsInGroup, metricValue } from './metrics.ts'
import { company, year } from './testData.ts'

const apple = company('AAPL', 'Apple Inc.', 'Information Technology', [
  year(2014, { netMargin: 0.2161 }),
  year(2015, { netMargin: 0.22845773698735639, peRatio: null }),
])

describe('metrics', () => {
  it('defines each of the 11 metrics once', () => {
    expect(METRICS).toHaveLength(11)
    expect(new Set(METRICS.map((m) => m.key)).size).toBe(11)
  })

  it('sorts the metrics into the groups size, performance and valuation', () => {
    expect(METRIC_GROUPS.map((g) => g.label)).toEqual(['Size', 'Performance', 'Valuation'])
    const keys = (group: 'size' | 'performance' | 'valuation') => metricsInGroup(group).map((m) => m.key)
    expect(keys('size')).toEqual(['estimatedMarketCap', 'revenue', 'netIncome', 'freeCashFlow'])
    expect(keys('performance')).toEqual(['netMargin', 'grossMargin', 'roe', 'revenueGrowth', 'currentRatio', 'debtToEquity'])
    expect(keys('valuation')).toEqual(['peRatio'])
  })

  it('gives a better direction only to performance metrics', () => {
    for (const metric of METRICS) {
      expect(metric.direction !== 0).toBe(metric.group === 'performance')
    }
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

  it('formats chart axis labels to fit the metric', () => {
    expect(formatMetricAxis('money', 100_000_000_000)).toBe('$100B')
    expect(formatMetricAxis('percent', 0.2)).toBe('20%')
    expect(formatMetricAxis('growth', 0.1)).toBe('+10%')
    expect(formatMetricAxis('ratio', 1.5)).toBe('1.5')
  })
})

describe('latest value', () => {
  it('takes the newest fiscal year that has a value (Intel: no market cap in FY2016)', () => {
    const years = [
      year(2015, { estimatedMarketCap: 165.8e9, netMargin: 0.206 }),
      year(2016, { estimatedMarketCap: null, netMargin: 0.174 }),
    ]
    expect(latestValue(years, 'netMargin')).toEqual({ fiscalYear: 2016, value: 0.174 })
    expect(latestValue(years, 'estimatedMarketCap')).toEqual({ fiscalYear: 2015, value: 165.8e9 })
    expect(latestValue(years, 'peRatio')).toBeNull()
  })
})
