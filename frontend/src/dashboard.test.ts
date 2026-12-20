import { describe, expect, it } from 'vitest'
import { bestPriceChanges, changeShade, largestCompanies, marketMap } from './dashboard.ts'
import { company, year } from './testData.ts'

// Real FY2015 market caps (rounded) and 2016 price changes
const apple = company('AAPL', 'Apple Inc.', 'Information Technology', [year(2015, { estimatedMarketCap: 660e9 })], 0.0792)
const microsoft = company('MSFT', 'Microsoft Corp.', 'Information Technology', [year(2015, { estimatedMarketCap: 361e9 })], 0.1035)
const walmart = company('WMT', 'Wal-Mart Stores', 'Consumer Staples', [year(2015, { estimatedMarketCap: 274e9 })], 0.1206)
const starbucks = company('SBUX', 'Starbucks Corp.', 'Consumer Discretionary', [year(2015, { estimatedMarketCap: 87e9 })], -0.0871)
// Test companies: one without a FY2015 market cap, one without a price change
const noMarketCap = company('NOMC', 'No Market Cap Inc.', 'Health Care', [year(2014, { estimatedMarketCap: 50e9 })], 0.2)
const noChange = company('NOCH', 'No Change Inc.', 'Health Care', [year(2015, { estimatedMarketCap: 900e9 })], null)

describe('change shade', () => {
  it('uses the dark shade from 5 % up or down and the light shade below', () => {
    expect(changeShade(0.1206)).toBe('pos-strong')
    expect(changeShade(0.05)).toBe('pos-strong')
    expect(changeShade(0.0499)).toBe('pos-light')
    expect(changeShade(-0.0499)).toBe('neg-light')
    expect(changeShade(-0.05)).toBe('neg-strong')
    expect(changeShade(-0.0871)).toBe('neg-strong')
  })

  it('counts exactly 0 as a rise', () => {
    expect(changeShade(0)).toBe('pos-light')
  })
})

describe('market map', () => {
  it('groups the companies by sector, with the FY2015 market cap as size and the price change', () => {
    const map = marketMap([apple, walmart, microsoft, starbucks])
    expect(map.sectors.map((sector) => sector.sector)).toEqual([
      'Consumer Discretionary',
      'Consumer Staples',
      'Information Technology',
    ])
    const tech = map.sectors[2].companies
    expect(tech.map((box) => box.company.ticker)).toEqual(['AAPL', 'MSFT'])
    expect(tech[0].marketCap).toBe(660e9)
    expect(tech[0].change).toBe(0.0792)
    expect(map.missing).toEqual([])
  })

  it('names a company without a FY2015 market cap instead of drawing a box; keeps a box without a change', () => {
    const map = marketMap([apple, noMarketCap, noChange])
    expect(map.missing.map((c) => c.ticker)).toEqual(['NOMC'])
    expect(map.sectors[0].sector).toBe('Health Care')
    expect(map.sectors[0].companies.map((box) => box.company.ticker)).toEqual(['NOCH'])
    expect(map.sectors[0].companies[0].change).toBeNull()
  })
})

describe('top-3 lists', () => {
  it('lists the three largest companies by FY2015 market cap', () => {
    const largest = largestCompanies([starbucks, walmart, apple, microsoft, noMarketCap])
    expect(largest.map((entry) => entry.company.ticker)).toEqual(['AAPL', 'MSFT', 'WMT'])
    expect(largest[0].value).toBe(660e9)
  })

  it('lists the three best price changes and leaves out companies without one', () => {
    const best = bestPriceChanges([apple, noChange, starbucks, microsoft, walmart])
    expect(best.map((entry) => entry.company.ticker)).toEqual(['WMT', 'MSFT', 'AAPL'])
    expect(best[0].value).toBe(0.1206)
  })

  it('returns fewer entries when fewer companies have a value', () => {
    expect(bestPriceChanges([starbucks, noChange]).map((entry) => entry.company.ticker)).toEqual(['SBUX'])
  })
})
