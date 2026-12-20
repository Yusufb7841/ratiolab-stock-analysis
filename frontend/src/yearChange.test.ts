import { describe, expect, it } from 'vitest'
import { getMetric } from './metrics.ts'
import { betterChange, yearChange } from './yearChange.ts'

// Apple's real values
describe('change vs the previous year', () => {
  it('counts a rise as better for performance metrics where higher is better', () => {
    // return on equity FY2015 44.7 % vs FY2014 35.4 %
    expect(yearChange(getMetric('roe'), 0.4474, 0.3542, 2014)).toEqual({
      arrow: '▲',
      tone: 'better',
      description: 'Higher than FY2014 (35.4%), better',
    })
    // net margin FY2016 21.2 % vs FY2015 22.8 %
    expect(yearChange(getMetric('netMargin'), 0.2119, 0.2285, 2015)?.tone).toBe('worse')
  })

  it('counts a fall as better for debt-to-equity', () => {
    // FY2015 0.54 vs FY2014 0.32: higher, so worse
    const change = yearChange(getMetric('debtToEquity'), 0.539, 0.3164, 2014)
    expect(change?.arrow).toBe('▲')
    expect(change?.tone).toBe('worse')
    expect(yearChange(getMetric('debtToEquity'), 0.3, 0.5, 2014)?.tone).toBe('better')
  })

  it('counts growth as better for amounts; the P/E ratio stays neutral', () => {
    // revenue FY2016 $215.6B vs FY2015 $233.7B
    expect(yearChange(getMetric('revenue'), 215_639_000_000, 233_715_000_000, 2015)).toEqual({
      arrow: '▼',
      tone: 'worse',
      description: 'Lower than FY2015 ($233.7B), worse',
    })
    expect(yearChange(getMetric('netIncome'), 53_394_000_000, 39_510_000_000, 2014)?.tone).toBe('better')
    // P/E FY2015 12.36 vs FY2014 15.52: lower, but neither better nor worse
    expect(yearChange(getMetric('peRatio'), 12.36, 15.52, 2014)).toEqual({
      arrow: '▼',
      tone: 'neutral',
      description: 'Lower than FY2014 (15.52)',
    })
  })

  it('gives every metric except the P/E ratio a better direction', () => {
    expect(betterChange(getMetric('estimatedMarketCap'))).toBe(1)
    expect(betterChange(getMetric('freeCashFlow'))).toBe(1)
    expect(betterChange(getMetric('currentRatio'))).toBe(1)
    expect(betterChange(getMetric('debtToEquity'))).toBe(-1)
    expect(betterChange(getMetric('peRatio'))).toBe(0)
  })

  it('shows no colour for N/A or for values that look the same in the table', () => {
    expect(yearChange(getMetric('revenueGrowth'), 0.0695, null, 2013)).toBeNull()
    expect(yearChange(getMetric('peRatio'), null, 12.36, 2015)).toBeNull()
    // 21.61 % and 21.64 % both show as "21.6%"
    expect(yearChange(getMetric('netMargin'), 0.2161, 0.2164, 2014)).toBeNull()
  })
})
