// Comparison of up to three companies: which companies are picked, and which value is highlighted as better.
import { metricValue, type MetricKey } from './metrics.ts'
import type { CompanySummary } from './types.ts'

/** The three dropdowns: two companies, the third is optional ('' = none). */
export const DEFAULT_PICKS = ['AAPL', 'MSFT', '']

/** The picked companies in dropdown order. Empty dropdowns are skipped. */
export function pickedCompanies(companies: CompanySummary[], picks: string[]): CompanySummary[] {
  const picked: CompanySummary[] = []
  for (const ticker of picks) {
    const company = companies.find((c) => c.ticker === ticker)
    if (company) picked.push(company)
  }
  return picked
}

/**
 * Positions of the better value in one row of the comparison, or none.
 * direction 1: higher is better, -1: lower is better, 0: no better direction, so nothing is highlighted.
 * Missing values (N/A) are ignored; with fewer than two values there is nothing to compare.
 * If several companies share the best value, all of them are highlighted.
 */
export function bestPositions(values: (number | null)[], direction: 1 | -1 | 0): number[] {
  const present = values.filter((value) => value !== null)
  if (direction === 0 || present.length < 2) {
    return []
  }
  const best = direction === 1 ? Math.max(...present) : Math.min(...present)
  const positions: number[] = []
  values.forEach((value, position) => {
    if (value === best) positions.push(position)
  })
  return positions
}

/**
 * The x-axis of the metric history: every fiscal year that at least one of the companies has, once, in order.
 * Apple and Microsoft give FY2013–FY2016; with Pfizer (FY2012–FY2015) it becomes FY2012–FY2016.
 */
export function historyYears(companies: CompanySummary[]): number[] {
  const years = new Set<number>()
  for (const company of companies) {
    for (const year of company.financialYears) {
      years.add(year.fiscalYear)
    }
  }
  return [...years].sort((a, b) => a - b)
}

/** One value per year for one company and metric; null where the company has no value or no such year (a gap). */
export function historyValues(company: CompanySummary, years: number[], key: MetricKey): (number | null)[] {
  return years.map((year) => metricValue(company, year, key))
}
