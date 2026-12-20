// Search, sector filter and sorting for the Companies table. Plain functions, so they can be tested without React.
import { metricValue, type MetricKey } from './metrics.ts'
import { priceChangeIn } from './prices.ts'
import type { CompanySummary } from './types.ts'

/** A column the table can be sorted by: name, one of the metrics or the price change of the year. */
export type SortKey = 'name' | 'priceChange' | MetricKey

export interface Sort {
  key: SortKey
  ascending: boolean
}

export const DEFAULT_SORT: Sort = { key: 'name', ascending: true }

/** True if the search text is part of the company name or ticker. Upper and lower case do not matter. */
export function matchesSearch(company: CompanySummary, search: string): boolean {
  const text = search.trim().toLowerCase()
  return company.name.toLowerCase().includes(text) || company.ticker.toLowerCase().includes(text)
}

/** The companies that match the search text and the sector. An empty sector means all sectors. */
export function filterCompanies(companies: CompanySummary[], search: string, sector: string): CompanySummary[] {
  return companies.filter((company) => matchesSearch(company, search) && (sector === '' || company.sector === sector))
}

/** Every fiscal year that any company has, in order (for the coverage table on the About Data page). */
export function fiscalYearsOf(companies: CompanySummary[]): number[] {
  const years = new Set(companies.flatMap((company) => company.financialYears.map((year) => year.fiscalYear)))
  return [...years].sort((a, b) => a - b)
}

/** Each sector once, in alphabetical order (for the sector dropdown). */
export function sectorsOf(companies: CompanySummary[]): string[] {
  return [...new Set(companies.map((company) => company.sector))].sort()
}

function sortValue(company: CompanySummary, key: SortKey, fiscalYear: number): string | number | null {
  if (key === 'name') return company.name
  // The price column shows the calendar year of the selected fiscal year
  if (key === 'priceChange') return priceChangeIn(company, fiscalYear)
  return metricValue(company, fiscalYear, key)
}

function compareValues(x: string | number, y: string | number): number {
  return typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))
}

/** A sorted copy of the list. Companies without a value (N/A) always come last, in both directions. */
export function sortCompanies(companies: CompanySummary[], sort: Sort, fiscalYear: number): CompanySummary[] {
  return [...companies].sort((a, b) => {
    const x = sortValue(a, sort.key, fiscalYear)
    const y = sortValue(b, sort.key, fiscalYear)
    if (x === null && y === null) return 0
    if (x === null) return 1
    if (y === null) return -1
    const order = compareValues(x, y)
    return sort.ascending ? order : -order
  })
}

/**
 * The sort after a click on a column header. The same column again flips the direction.
 * A new column starts with A → Z for the name and high → low for numbers.
 */
export function nextSort(current: Sort, key: SortKey): Sort {
  if (current.key === key) {
    return { key, ascending: !current.ascending }
  }
  return { key, ascending: key === 'name' }
}
