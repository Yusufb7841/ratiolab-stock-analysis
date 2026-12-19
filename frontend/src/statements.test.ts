import { describe, expect, it } from 'vitest'
import { STATEMENTS, statementSeries } from './statements.ts'
import { year } from './testData.ts'

// Apple FY2014 and FY2015, whole USD, as in fundamentals.csv (FCF = operating cash flow + capital expenditures)
const appleYears = [
  year(2014, {
    revenue: 182_795_000_000, netIncome: 39_510_000_000, totalAssets: 231_839_000_000, totalLiabilities: 120_292_000_000,
    totalEquity: 111_547_000_000, operatingCashFlow: 59_713_000_000, freeCashFlow: 50_142_000_000,
  }),
  year(2015, {
    revenue: 233_715_000_000, netIncome: 53_394_000_000, totalAssets: 290_345_000_000, totalLiabilities: 170_990_000_000,
    totalEquity: 119_355_000_000, operatingCashFlow: 81_266_000_000, freeCashFlow: 70_019_000_000,
  }),
]

const [income, balance, cashFlow] = STATEMENTS

describe('statement charts', () => {
  it('defines the three charts with their bars in a fixed order', () => {
    expect(STATEMENTS.map((s) => s.title)).toEqual(['Income statement', 'Balance sheet', 'Cash flow'])
    expect(income.bars.map((b) => b.label)).toEqual(['Revenue', 'Net income'])
    expect(balance.bars.map((b) => b.label)).toEqual(['Total assets', 'Total liabilities', 'Total equity'])
    expect(cashFlow.bars.map((b) => b.label)).toEqual(['Operating cash flow', 'Free cash flow'])
  })

  it('takes the values of each fiscal year in order (Apple, as in the CSV)', () => {
    expect(statementSeries(appleYears, income)).toEqual([
      { label: 'Revenue', values: [182_795_000_000, 233_715_000_000] },
      { label: 'Net income', values: [39_510_000_000, 53_394_000_000] },
    ])
    expect(statementSeries(appleYears, balance)).toEqual([
      { label: 'Total assets', values: [231_839_000_000, 290_345_000_000] },
      { label: 'Total liabilities', values: [120_292_000_000, 170_990_000_000] },
      { label: 'Total equity', values: [111_547_000_000, 119_355_000_000] },
    ])
    expect(statementSeries(appleYears, cashFlow)).toEqual([
      { label: 'Operating cash flow', values: [59_713_000_000, 81_266_000_000] },
      { label: 'Free cash flow', values: [50_142_000_000, 70_019_000_000] },
    ])
  })

  it('balance sheet: total assets equal total liabilities plus total equity (Apple FY2015)', () => {
    const [assets, liabilities, equity] = statementSeries(appleYears, balance).map((s) => s.values[1] as number)
    expect(liabilities + equity).toBe(assets)
  })

  it('keeps a missing value as null in its year, so the other years stay in place', () => {
    const years = [year(2015, { revenue: 1_000_000_000 }), year(2016, { revenue: null }), year(2017, { revenue: 2_000_000_000 })]
    expect(statementSeries(years, income)[0].values).toEqual([1_000_000_000, null, 2_000_000_000])
  })
})
