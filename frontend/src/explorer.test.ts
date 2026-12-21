import { describe, expect, it } from 'vitest'
import { DEFAULT_X_METRIC, DEFAULT_Y_METRIC, explorerPoints, median } from './explorer.ts'
import { company, year } from './testData.ts'

// Real FY2015 revenue growth and net margin; FY2013 growth is N/A except for Pfizer (data from FY2012)
const companies = [
  company('AAPL', 'Apple Inc.', 'Information Technology', [
    year(2013, { revenueGrowth: null, netMargin: 0.2167 }),
    year(2015, { revenueGrowth: 0.27856341803659834, netMargin: 0.22845773698735639 }),
  ]),
  company('PFE', 'Pfizer Inc.', 'Health Care', [
    year(2013, { revenueGrowth: -0.0559, netMargin: 0.4272 }),
    year(2015, { revenueGrowth: -0.015200080637032598, netMargin: 0.14247405375529673 }),
  ]),
  company('WMT', 'Wal-Mart Stores', 'Consumer Staples', [
    year(2013, { revenueGrowth: null, netMargin: 0.0362 }),
    year(2015, { revenueGrowth: 0.019645429083717136, netMargin: 0.03369291940096901 }),
  ]),
]

describe('chart explorer', () => {
  it('starts with revenue growth (x) against net margin (y)', () => {
    expect([DEFAULT_X_METRIC, DEFAULT_Y_METRIC]).toEqual(['revenueGrowth', 'netMargin'])
  })

  it('gives every company with both values one dot (FY2015)', () => {
    const { points, missing } = explorerPoints(companies, 2015, 'revenueGrowth', 'netMargin')
    expect(points.map((p) => [p.company.ticker, p.x, p.y])).toEqual([
      ['AAPL', 0.27856341803659834, 0.22845773698735639],
      ['PFE', -0.015200080637032598, 0.14247405375529673],
      ['WMT', 0.019645429083717136, 0.03369291940096901],
    ])
    expect(missing).toEqual([])
  })

  it('leaves out a company when one of the two values is missing (FY2013 revenue growth)', () => {
    const { points, missing } = explorerPoints(companies, 2013, 'revenueGrowth', 'netMargin')
    expect(points.map((p) => p.company.ticker)).toEqual(['PFE'])
    expect(missing.map((c) => c.ticker)).toEqual(['AAPL', 'WMT'])
  })

  it('also works with the same metric on both axes (dots on a diagonal)', () => {
    const { points } = explorerPoints(companies, 2015, 'netMargin', 'netMargin')
    expect(points.every((p) => p.x === p.y)).toBe(true)
  })
})

describe('median for the reference lines', () => {
  it('takes the middle value, or the mean of the two middle values', () => {
    expect(median([0.3, 0.1, 0.2])).toBe(0.2)
    expect(median([4, 1, 3, 2])).toBe(2.5)
    // one far-out value does not pull the median (the average would be 7.5)
    expect(median([1, 2, 3, 24])).toBe(2.5)
    expect(median([])).toBeNull()
  })
})

