import { describe, expect, it } from 'vitest'
import { bestPositions, DEFAULT_PICKS, historyValues, historyYears, pickedCompanies } from './compare.ts'
import { METRICS } from './metrics.ts'
import { company, year } from './testData.ts'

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
    expect(keys(1)).toEqual(['netMargin', 'grossMargin', 'roe', 'revenueGrowth', 'currentRatio'])
    expect(keys(-1)).toEqual(['debtToEquity'])
    expect(keys(0)).toEqual(['estimatedMarketCap', 'revenue', 'netIncome', 'freeCashFlow', 'peRatio'])
  })
})

// Real ROE and P/E values per fiscal year
const appleHistory = company('AAPL', 'Apple Inc.', 'Information Technology', [
  year(2013, { roe: 0.29977579745687943 }),
  year(2014, { roe: 0.3542004715501089 }),
  year(2015, { roe: 0.44735453060198566 }),
  year(2016, { roe: 0.3562366958026963 }),
])
const pfizerHistory = company('PFE', 'Pfizer Inc.', 'Health Care', [
  year(2012, { roe: 0.17930100910657149 }),
  year(2013, { roe: 0.2883483821929836 }),
  year(2014, { roe: 0.12811882021290025 }),
  year(2015, { roe: 0.10754017305315204 }),
])
const intelHistory = company('INTC', 'Intel Corp.', 'Information Technology', [
  year(2015, { peRatio: 14.514522821576762 }),
  year(2016, { peRatio: null }),
])

describe('metric history', () => {
  it('uses only the fiscal years the picked companies have', () => {
    expect(historyYears([appleHistory])).toEqual([2013, 2014, 2015, 2016])
    expect(historyYears([appleHistory, pfizerHistory])).toEqual([2012, 2013, 2014, 2015, 2016])
    expect(historyYears([])).toEqual([])
  })

  it('gives one value per year and a gap (null) where a company has no such year', () => {
    const years = historyYears([appleHistory, pfizerHistory])
    expect(historyValues(appleHistory, years, 'roe')).toEqual([
      null, 0.29977579745687943, 0.3542004715501089, 0.44735453060198566, 0.3562366958026963,
    ])
    expect(historyValues(pfizerHistory, years, 'roe')).toEqual([
      0.17930100910657149, 0.2883483821929836, 0.12811882021290025, 0.10754017305315204, null,
    ])
  })

  it('also leaves a gap where the value itself is missing (Intel FY2016 P/E)', () => {
    expect(historyValues(intelHistory, [2015, 2016], 'peRatio')).toEqual([14.514522821576762, null])
  })
})
