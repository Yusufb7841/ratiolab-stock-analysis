import { describe, expect, it } from 'vitest'
import { bestPositions, DEFAULT_PICKS, pickedCompanies } from './compare.ts'
import { METRICS } from './metrics.ts'
import { company } from './testData.ts'

const companies = [
  company('AAPL', 'Apple Inc.', 'Information Technology'),
  company('INTC', 'Intel Corp.', 'Information Technology'),
  company('MSFT', 'Microsoft Corp.', 'Information Technology'),
]

describe('picked companies', () => {
  it('starts with Apple and Microsoft, the third dropdown empty', () => {
    expect(DEFAULT_PICKS).toEqual(['AAPL', 'MSFT', ''])
  })

  it('keeps the dropdown order and skips the empty dropdown', () => {
    expect(pickedCompanies(companies, ['MSFT', 'AAPL', '']).map((c) => c.ticker)).toEqual(['MSFT', 'AAPL'])
    expect(pickedCompanies(companies, ['AAPL', 'MSFT', 'INTC']).map((c) => c.ticker)).toEqual(['AAPL', 'MSFT', 'INTC'])
  })
})

// Real FY2015 values, in the order Apple, Microsoft, Intel
describe('highlighting the better value', () => {
  it('higher is better: the highest value (net margin: Apple 22.8 %)', () => {
    expect(bestPositions([0.22845773698735639, 0.13029493481513144, 0.2063047601842652], 1)).toEqual([0])
  })

  it('also for values close together (current ratio: Microsoft 2.47 vs Intel 2.45)', () => {
    expect(bestPositions([1.1087706239920605, 2.4734022196708763, 2.4491882909369806], 1)).toEqual([1])
  })

  it('lower is better: the lowest value (debt-to-equity: Intel 0.37)', () => {
    expect(bestPositions([0.5389635959951405, 0.44069278123946404, 0.37112220676107066], -1)).toEqual([2])
  })

  it('works with negative values (revenue growth: Intel −0.9 %; −1 % beats −5 %)', () => {
    expect(bestPositions([0.27856341803659834, 0.07770087409164717, -0.009217827098621845], 1)).toEqual([0])
    expect(bestPositions([-0.05, -0.01], 1)).toEqual([1])
  })

  it('no better direction: nothing highlighted (P/E ratio)', () => {
    expect(bestPositions([12.360991271551725, 29.630873825503357, 14.514522821576762], 0)).toEqual([])
  })

  it('ignores N/A, and needs at least two values to compare', () => {
    expect(bestPositions([null, 0.13, 0.21], 1)).toEqual([2])
    // e.g. FY2013 revenue growth: Apple N/A (first year), Pfizer has a value
    expect(bestPositions([null, 0.05], 1)).toEqual([])
    expect(bestPositions([null, null, null], 1)).toEqual([])
  })

  it('highlights every company that shares the best value', () => {
    expect(bestPositions([0.2, 0.2, 0.1], 1)).toEqual([0, 1])
  })

  it('uses the decided directions: only the five performance ratios can be highlighted', () => {
    const keys = (direction: number) => METRICS.filter((m) => m.direction === direction).map((m) => m.key)
    expect(keys(1)).toEqual(['netMargin', 'roe', 'revenueGrowth', 'currentRatio'])
    expect(keys(-1)).toEqual(['debtToEquity'])
    expect(keys(0)).toEqual(['estimatedMarketCap', 'revenue', 'netIncome', 'freeCashFlow', 'peRatio'])
  })
})
