import { describe, expect, it } from 'vitest'
import { DEFAULT_SORT, filterCompanies, fiscalYearsOf, matchesSearch, nextSort, sectorsOf, sortCompanies } from './companyList.ts'
import { company, year } from './testData.ts'

// Small test list. The values are made up for the tests; Microsoft has no FY2015 net margin on purpose.
const apple = company('AAPL', 'Apple Inc.', 'Information Technology', [
  year(2014, { netMargin: 0.2161 }),
  year(2015, { netMargin: 0.2285 }),
])
const microsoft = company('MSFT', 'Microsoft Corp.', 'Information Technology', [
  year(2014, { netMargin: 0.2542 }),
  year(2015, { netMargin: null }),
])
const pfizer = company('PFE', 'Pfizer Inc.', 'Health Care', [year(2015, { netMargin: 0.1415 })])
const walmart = company('WMT', 'Wal-Mart Stores', 'Consumer Staples', [year(2015, { netMargin: 0.0337 })])
const companies = [apple, microsoft, pfizer, walmart]

const tickers = (list: { ticker: string }[]) => list.map((c) => c.ticker)

describe('search', () => {
  it('matches the name or the ticker, ignoring case and spaces around the text', () => {
    expect(matchesSearch(apple, 'apple')).toBe(true)
    expect(matchesSearch(apple, 'aapl')).toBe(true)
    expect(matchesSearch(microsoft, '  MiCrO ')).toBe(true)
    expect(matchesSearch(apple, 'pfizer')).toBe(false)
  })

  it('shows all companies for an empty search', () => {
    expect(tickers(filterCompanies(companies, '', ''))).toEqual(['AAPL', 'MSFT', 'PFE', 'WMT'])
    expect(tickers(filterCompanies(companies, '   ', ''))).toEqual(['AAPL', 'MSFT', 'PFE', 'WMT'])
  })

  it('returns an empty list when nothing matches', () => {
    expect(filterCompanies(companies, 'xyz', '')).toEqual([])
  })
})

describe('sector filter', () => {
  it('keeps only the companies of the selected sector', () => {
    expect(tickers(filterCompanies(companies, '', 'Information Technology'))).toEqual(['AAPL', 'MSFT'])
  })

  it('combines search and sector', () => {
    expect(tickers(filterCompanies(companies, 'micro', 'Information Technology'))).toEqual(['MSFT'])
    expect(tickers(filterCompanies(companies, 'micro', 'Health Care'))).toEqual([])
  })

  it('lists each sector once, in alphabetical order', () => {
    expect(sectorsOf(companies)).toEqual(['Consumer Staples', 'Health Care', 'Information Technology'])
  })
})

describe('sorting', () => {
  it('sorts by name A → Z by default and Z → A when flipped', () => {
    expect(tickers(sortCompanies(companies, DEFAULT_SORT, 2015))).toEqual(['AAPL', 'MSFT', 'PFE', 'WMT'])
    expect(tickers(sortCompanies(companies, { key: 'name', ascending: false }, 2015))).toEqual(['WMT', 'PFE', 'MSFT', 'AAPL'])
  })

  it('sorts by a metric and always puts N/A last', () => {
    expect(tickers(sortCompanies(companies, { key: 'netMargin', ascending: false }, 2015))).toEqual(['AAPL', 'PFE', 'WMT', 'MSFT'])
    expect(tickers(sortCompanies(companies, { key: 'netMargin', ascending: true }, 2015))).toEqual(['WMT', 'PFE', 'AAPL', 'MSFT'])
  })

  it('uses the values of the selected fiscal year', () => {
    // In FY2014 Microsoft has the highest net margin; Pfizer and Walmart have no FY2014 in the test data.
    expect(tickers(sortCompanies(companies, { key: 'netMargin', ascending: false }, 2014))).toEqual(['MSFT', 'AAPL', 'PFE', 'WMT'])
  })

  it('returns a sorted copy and leaves the original list unchanged', () => {
    sortCompanies(companies, { key: 'name', ascending: false }, 2015)
    expect(tickers(companies)).toEqual(['AAPL', 'MSFT', 'PFE', 'WMT'])
  })

  it('flips the direction on the same column; a new column starts A → Z for text, high → low for numbers', () => {
    expect(nextSort(DEFAULT_SORT, 'name')).toEqual({ key: 'name', ascending: false })
    expect(nextSort(DEFAULT_SORT, 'netMargin')).toEqual({ key: 'netMargin', ascending: false })
    expect(nextSort({ key: 'netMargin', ascending: false }, 'netMargin')).toEqual({ key: 'netMargin', ascending: true })
  })
})

describe('fiscal years of all companies', () => {
  it('lists every fiscal year once, in order', () => {
    const merck = company('MRK', 'Merck & Co.', 'Health Care', [year(2012, {}), year(2013, {})])
    const apple = company('AAPL', 'Apple Inc.', 'Information Technology', [year(2013, {}), year(2016, {})])
    expect(fiscalYearsOf([apple, merck])).toEqual([2012, 2013, 2016])
  })
})

describe('sorting by the price change of the selected year', () => {
  it('sorts high → low by the change in the calendar year of the fiscal year; no change comes last', () => {
    const apple = company('AAPL', 'Apple Inc.', 'Information Technology', [], { 2015: -0.046 })
    const microsoft = company('MSFT', 'Microsoft Corp.', 'Information Technology', [], { 2015: 0.194 })
    const noPrices = company('NOPR', 'No Prices Inc.', 'Health Care')
    const sorted = sortCompanies([apple, noPrices, microsoft], nextSort(DEFAULT_SORT, 'priceChange'), 2015)
    expect(sorted.map((c) => c.ticker)).toEqual(['MSFT', 'AAPL', 'NOPR'])
  })
})

