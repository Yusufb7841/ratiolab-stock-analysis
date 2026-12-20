import { describe, expect, it } from 'vitest'
import { calculation, previousYear } from './calculation.ts'
import { year } from './testData.ts'

// Apple FY2014 and FY2015 and Intel FY2016, the real values from the API
const apple2014 = year(2014, { periodEnd: '2014-09-27', revenue: 182_795_000_000 })
const apple2015 = year(2015, {
  periodEnd: '2015-09-26',
  revenue: 233_715_000_000,
  netIncome: 53_394_000_000,
  totalEquity: 119_355_000_000,
  operatingCashFlow: 81_266_000_000,
  capitalExpenditures: -11_247_000_000,
  longTermDebt: 53_329_000_000,
  shortTermDebt: 10_999_000_000,
  eps: 9.28,
  estimatedShares: 5_753_663_793.1,
  valuationPrice: 114.709999,
  valuationDate: '2015-09-25',
  netMargin: 0.22845773698735639,
  grossProfit: 93_626_000_000,
  grossMargin: 0.4005990201741437,
  freeCashFlow: 70_019_000_000,
  debtToEquity: 0.5389635959951405,
  peRatio: 12.360991271551725,
  estimatedMarketCap: 660_002_767_953,
  revenueGrowth: 0.27856341803659834,
})
const intel2016 = year(2016, { eps: null, estimatedShares: null, valuationPrice: 36.27, valuationDate: '2016-12-30' })

describe('calculation details', () => {
  it('shows the formula, both inputs with their CSV column names and the result (net margin)', () => {
    const calc = calculation('netMargin', apple2015, apple2014)
    expect(calc.formula).toBe('Net Income ÷ Total Revenue')
    expect(calc.inputs).toEqual([
      { label: 'Net Income', text: '$53.4B' },
      { label: 'Total Revenue', text: '$233.7B' },
    ])
    expect(calc.result).toBe('22.8%')
    expect(calc.reason).toBeNull()
    expect(calc.valuationDate).toBeNull()
  })

  it('shows all three inputs of debt-to-equity and the negative capital expenditures of free cash flow', () => {
    expect(calculation('debtToEquity', apple2015, apple2014).inputs.map((input) => input.text)).toEqual([
      '$53.3B',
      '$11.0B',
      '$119.4B',
    ])
    const fcf = calculation('freeCashFlow', apple2015, apple2014)
    expect(fcf.inputs).toEqual([
      { label: 'Net Cash Flow-Operating', text: '$81.3B' },
      { label: 'Capital Expenditures', text: '−$11.2B' },
    ])
    expect(fcf.result).toBe('$70.0B')
  })

  it('shows the valuation price and its day for market cap and P/E', () => {
    const marketCap = calculation('estimatedMarketCap', apple2015, apple2014)
    expect(marketCap.inputs).toEqual([
      { label: 'Estimated Shares Outstanding', text: '5.75B' },
      { label: 'Valuation price', text: '$114.71' },
    ])
    expect(marketCap.result).toBe('$660.0B')
    expect(marketCap.valuationDate).toBe('2015-09-25')
    expect(calculation('peRatio', apple2015, apple2014).result).toBe('12.36')
  })

  it("compares revenue growth with the previous year's revenue", () => {
    const growth = calculation('revenueGrowth', apple2015, apple2014)
    expect(growth.inputs).toEqual([
      { label: 'Total Revenue FY2015', text: '$233.7B' },
      { label: 'Total Revenue FY2014', text: '$182.8B' },
    ])
    expect(growth.result).toBe('+27.9%')
  })

  it('explains an N/A: first year, empty input, zero or negative denominator', () => {
    expect(calculation('revenueGrowth', apple2014, null).reason).toContain('first fiscal year')
    // Intel FY2016: the source has no Earnings Per Share and no estimated shares
    const pe = calculation('peRatio', intel2016, null)
    expect(pe.result).toBe('N/A')
    expect(pe.reason).toBe('Earnings Per Share is empty in the source data.')
    expect(calculation('estimatedMarketCap', intel2016, null).reason).toBe(
      'Estimated Shares Outstanding is empty in the source data.',
    )
    const negativeEquity = year(2015, { netIncome: 1e9, totalEquity: -5e9 })
    expect(calculation('roe', negativeEquity, null).reason).toBe(
      'Total Equity is zero or negative, so the result would have no meaning.',
    )
  })

  it('finds the previous fiscal year in the sorted list', () => {
    const years = [apple2014, apple2015]
    expect(previousYear(years, apple2015)).toBe(apple2014)
    expect(previousYear(years, apple2014)).toBeNull()
  })

  it('shows gross profit and revenue for the gross margin', () => {
    const calc = calculation('grossMargin', apple2015, apple2014)
    expect(calc.formula).toBe('Gross Profit ÷ Total Revenue')
    expect(calc.inputs).toEqual([
      { label: 'Gross Profit', text: '$93.6B' },
      { label: 'Total Revenue', text: '$233.7B' },
    ])
    expect(calc.result).toBe('40.1%')
  })
})
