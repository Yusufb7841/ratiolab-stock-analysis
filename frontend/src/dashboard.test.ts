import { describe, expect, it } from 'vitest'
import { bestPriceChanges, changeShade, dashboardStats, largestCompanies, marketMap } from './dashboard.ts'
import { priceChangeIn } from './prices.ts'
import { company, year } from './testData.ts'

// Real FY2015 market caps (rounded) and price changes during 2015 and 2014
const apple = company('AAPL', 'Apple Inc.', 'Information Technology', [year(2015, { estimatedMarketCap: 660e9 })], {
  2014: 0.377,
  2015: -0.046,
})
const microsoft = company('MSFT', 'Microsoft Corp.', 'Information Technology', [year(2015, { estimatedMarketCap: 361e9 })], {
  2015: 0.194,
})
const walmart = company('WMT', 'Wal-Mart Stores', 'Consumer Staples', [year(2015, { estimatedMarketCap: 274e9 })], {
  2015: -0.286,
})
const starbucks = company('SBUX', 'Starbucks Corp.', 'Consumer Discretionary', [year(2015, { estimatedMarketCap: 87e9 })], {
  2015: 0.463,
})
// Test companies: one without a FY2015 market cap, one without a price change in 2015
const noMarketCap = company('NOMC', 'No Market Cap Inc.', 'Health Care', [year(2014, { estimatedMarketCap: 50e9 })], {
  2015: 0.2,
})
const noChange = company('NOCH', 'No Change Inc.', 'Health Care', [year(2015, { estimatedMarketCap: 900e9 })], {
  2014: 0.1,
})

describe('change shade', () => {
  it('uses the dark shade from 10 % up or down and the light shade below', () => {
    expect(changeShade(0.463)).toBe('pos-strong')
    expect(changeShade(0.1)).toBe('pos-strong')
    expect(changeShade(0.0999)).toBe('pos-light')
    expect(changeShade(-0.0999)).toBe('neg-light')
    expect(changeShade(-0.1)).toBe('neg-strong')
    expect(changeShade(-0.286)).toBe('neg-strong')
  })

  it('counts exactly 0 as a rise', () => {
    expect(changeShade(0)).toBe('pos-light')
  })
})

describe('price change in a year', () => {
  it('reads the change of that year, null for a year without one', () => {
    expect(priceChangeIn(apple, 2014)).toBe(0.377)
    expect(priceChangeIn(apple, 2015)).toBe(-0.046)
    expect(priceChangeIn(microsoft, 2014)).toBeNull()
  })
})

describe('market map', () => {
  it('groups the companies by sector, with the market cap and the price change of the chosen year', () => {
    const map = marketMap([apple, walmart, microsoft, starbucks], 2015)
    expect(map.sectors.map((sector) => sector.sector)).toEqual([
      'Consumer Discretionary',
      'Consumer Staples',
      'Information Technology',
    ])
    const tech = map.sectors[2].companies
    expect(tech.map((box) => box.company.ticker)).toEqual(['AAPL', 'MSFT'])
    expect(tech[0].marketCap).toBe(660e9)
    expect(tech[0].change).toBe(-0.046)
    expect(map.missing).toEqual([])
  })

  it('names a company without a market cap in that year instead of drawing a box; keeps a box without a change', () => {
    const map = marketMap([apple, noMarketCap, noChange], 2015)
    expect(map.missing.map((c) => c.ticker)).toEqual(['NOMC'])
    expect(map.sectors[0].sector).toBe('Health Care')
    expect(map.sectors[0].companies.map((box) => box.company.ticker)).toEqual(['NOCH'])
    expect(map.sectors[0].companies[0].change).toBeNull()
  })
})

describe('stat tiles', () => {
  it('adds up the market caps, counts the rising prices and finds the largest sector', () => {
    const stats = dashboardStats(marketMap([apple, walmart, microsoft, starbucks, noChange], 2015))
    expect(stats.totalMarketCap).toBe(660e9 + 274e9 + 361e9 + 87e9 + 900e9)
    expect(stats.rose).toBe(2) // Microsoft and Starbucks
    expect(stats.withChange).toBe(4) // the test company has no change in 2015
    expect(stats.largestSector?.sector).toBe('Information Technology')
    expect(stats.largestSector?.share).toBeCloseTo(1021 / 2282)
  })
})

describe('top-3 lists', () => {
  it('lists the three largest companies by market cap in that fiscal year', () => {
    const largest = largestCompanies([starbucks, walmart, apple, microsoft, noMarketCap], 2015)
    expect(largest.map((entry) => entry.company.ticker)).toEqual(['AAPL', 'MSFT', 'WMT'])
    expect(largest[0].value).toBe(660e9)
  })

  it('lists the three best price changes of that year and leaves out companies without one', () => {
    const best = bestPriceChanges([apple, noChange, starbucks, microsoft, walmart], 2015)
    expect(best.map((entry) => entry.company.ticker)).toEqual(['SBUX', 'MSFT', 'AAPL'])
    expect(best[2].value).toBe(-0.046)
  })

  it('returns fewer entries when fewer companies have a value', () => {
    expect(bestPriceChanges([apple, microsoft, noChange], 2014).map((entry) => entry.company.ticker)).toEqual([
      'AAPL',
      'NOCH',
    ])
  })
})
