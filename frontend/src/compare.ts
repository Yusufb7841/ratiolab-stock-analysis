// Comparison of up to three companies: which companies are picked, and which value is highlighted as better.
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
