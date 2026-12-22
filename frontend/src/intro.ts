// The intro slides: whether they were already seen, and the example they show. Plain functions, testable without React.
import { largestCompanies } from './dashboard.ts'
import type { CompanySummary, FinancialYear } from './types.ts'

/** The key under which "intro seen" is saved in the browser (like the watchlist and the theme) */
export const INTRO_KEY = 'ratiolab-intro-seen'

/** True if the intro was closed before. If the browser blocks the storage, the intro is shown. */
export function introSeen(): boolean {
  try {
    return localStorage.getItem(INTRO_KEY) === 'yes'
  } catch {
    return false
  }
}

/** Remembers that the intro was seen, so it does not open by itself again. */
export function markIntroSeen(): void {
  try {
    localStorage.setItem(INTRO_KEY, 'yes')
  } catch {
    // storage blocked: the intro opens again after a reload, nothing else breaks
  }
}

export interface IntroExample {
  company: CompanySummary
  year: FinancialYear
}

/**
 * The calculation example of the intro: the largest company of that fiscal year (Apple in FY2015) with its year,
 * so the slide shows real numbers from the data. Null if no company has a market cap in that year.
 */
export function introExample(companies: CompanySummary[], fiscalYear: number): IntroExample | null {
  const largest = largestCompanies(companies, fiscalYear, 1)[0]
  const year = largest?.company.financialYears.find((entry) => entry.fiscalYear === fiscalYear)
  return largest && year ? { company: largest.company, year } : null
}
