// The three statement charts on the company page and the values each one shows.
import type { FinancialYear } from './types.ts'

type StatementValueKey =
  | 'revenue'
  | 'netIncome'
  | 'totalAssets'
  | 'totalLiabilities'
  | 'totalEquity'
  | 'operatingCashFlow'
  | 'freeCashFlow'

export interface Statement {
  title: string
  subtitle: string
  /** One bar per value and fiscal year */
  bars: { key: StatementValueKey; label: string }[]
}

export const STATEMENTS: Statement[] = [
  {
    title: 'Income statement',
    subtitle: 'USD billions per fiscal year',
    bars: [
      { key: 'revenue', label: 'Revenue' },
      { key: 'netIncome', label: 'Net income' },
    ],
  },
  {
    title: 'Balance sheet',
    subtitle: 'USD billions at fiscal year-end',
    bars: [
      { key: 'totalAssets', label: 'Total assets' },
      { key: 'totalLiabilities', label: 'Total liabilities' },
      { key: 'totalEquity', label: 'Total equity' },
    ],
  },
  {
    title: 'Cash flow',
    subtitle: 'USD billions per fiscal year',
    bars: [
      { key: 'operatingCashFlow', label: 'Operating cash flow' },
      { key: 'freeCashFlow', label: 'Free cash flow' },
    ],
  },
]

export interface BarSeries {
  label: string
  /** One value per fiscal year, in the same order as the years; null = N/A (no bar) */
  values: (number | null)[]
}

/** The bars of one statement chart: one series per value, one entry per fiscal year. */
export function statementSeries(financialYears: FinancialYear[], statement: Statement): BarSeries[] {
  return statement.bars.map((bar) => ({
    label: bar.label,
    values: financialYears.map((year) => year[bar.key]),
  }))
}
