import { describe, expect, it } from 'vitest'
import { METRICS } from './metrics.ts'
import { axisStart, rankCompanies } from './rankings.ts'
import { company, year } from './testData.ts'

// Real FY2015 net margins; revenue growth FY2013 is N/A for companies whose data starts in FY2013
const companies = [
  company('AAPL', 'Apple Inc.', 'Information Technology', [
    year(2013, { revenueGrowth: null }),
    year(2015, { netMargin: 0.22845773698735639 }),
  ]),
  company('COST', 'Costco Co.', 'Consumer Staples', [year(2013, { revenueGrowth: null }), year(2015, { netMargin: 0.0204 })]),
  company('MSFT', 'Microsoft Corp.', 'Information Technology', [
    year(2013, { revenueGrowth: null }),
    year(2015, { netMargin: 0.13029493481513144 }),
  ]),
  company('PFE', 'Pfizer Inc.', 'Health Care', [year(2013, { revenueGrowth: -0.0559 }), year(2015, { netMargin: 0.1424 })]),
  company('WMT', 'Wal-Mart Stores', 'Consumer Staples', [year(2013, { revenueGrowth: null }), year(2015, { netMargin: 0.0337 })]),
]

const tickers = (ranking: ReturnType<typeof rankCompanies>) => ranking.ranked.map((entry) => entry.company.ticker)

describe('rankings', () => {
  it('sorts high → low by default (FY2015 net margin)', () => {
    expect(tickers(rankCompanies(companies, 2015, 'netMargin', true))).toEqual(['AAPL', 'PFE', 'MSFT', 'WMT', 'COST'])
  })

  it('sorts low → high with the toggle', () => {
    expect(tickers(rankCompanies(companies, 2015, 'netMargin', false))).toEqual(['COST', 'WMT', 'MSFT', 'PFE', 'AAPL'])
  })

  it('keeps the values, so the chart can show them', () => {
    expect(rankCompanies(companies, 2015, 'netMargin', true).ranked[0].value).toBe(0.22845773698735639)
  })

  it('lists companies without a value separately instead of ranking them (FY2013 revenue growth)', () => {
    const ranking = rankCompanies(companies, 2013, 'revenueGrowth', true)
    expect(tickers(ranking)).toEqual(['PFE'])
    expect(ranking.missing.map((c) => c.ticker)).toEqual(['AAPL', 'COST', 'MSFT', 'WMT'])
  })

  it('keeps the input order for equal values', () => {
    const equal = [company('A', 'A', 'S', [year(2015, { roe: 0.2 })]), company('B', 'B', 'S', [year(2015, { roe: 0.2 })])]
    expect(tickers(rankCompanies(equal, 2015, 'roe', true))).toEqual(['A', 'B'])
    expect(tickers(rankCompanies(equal, 2015, 'roe', false))).toEqual(['A', 'B'])
  })
})

describe('metric explanations', () => {
  it('gives every metric a meaning, a formula and how to read it', () => {
    for (const metric of METRICS) {
      expect(metric.meaning.length, metric.key).toBeGreaterThan(10)
      expect(metric.formula.length, metric.key).toBeGreaterThan(5)
      expect(metric.howToRead.length, metric.key).toBeGreaterThan(10)
    }
  })

  it('says "higher/lower is better" exactly where the comparison highlights it', () => {
    for (const metric of METRICS) {
      expect(metric.howToRead.includes('Higher is better'), metric.key).toBe(metric.direction === 1)
      expect(metric.howToRead.includes('Lower is better'), metric.key).toBe(metric.direction === -1)
    }
  })
})

describe('axis start of the ranking chart', () => {
  it('starts at 0 when no value is negative', () => {
    expect(axisStart([0.228, 0.02, 0])).toBe(0)
  })

  it('starts at a round value below the lowest negative one', () => {
    // revenue growth FY2015: Merck −6.5 % … Apple +27.9 % → −10 %
    expect(axisStart([-0.065, 0.279])).toBeCloseTo(-0.1)
  })

  it('leaves at least an eighth of the range, so the label does not crowd the 0', () => {
    // −0.9 % alone would give −1 %, right next to 0 %; an eighth of 28.8 % is 3.6 % → −5 %
    expect(axisStart([-0.009, 0.279])).toBeCloseTo(-0.05)
  })
})

