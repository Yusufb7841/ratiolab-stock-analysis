// The ranking of all companies for one metric and fiscal year. A plain function, so it can be tested without React.
import { metricValue, type MetricKey } from './metrics.ts'
import type { CompanySummary } from './types.ts'

/** The metric the Rankings page starts with */
export const DEFAULT_RANKING_METRIC: MetricKey = 'netMargin'

export interface RankedCompany {
  company: CompanySummary
  value: number
}

export interface Ranking {
  /** Companies with a value, sorted */
  ranked: RankedCompany[]
  /** Companies without a value in that year (N/A); shown below the chart instead of a bar */
  missing: CompanySummary[]
}

/**
 * Sorts the companies by one metric in one fiscal year: high → low, or low → high when `highFirst` is false.
 * The order only says which value is higher, not which is better (Rankings show no "best" or "worst").
 * Equal values keep the input order (sorting is stable).
 */
export function rankCompanies(
  companies: CompanySummary[],
  fiscalYear: number,
  key: MetricKey,
  highFirst: boolean,
): Ranking {
  const ranked: RankedCompany[] = []
  const missing: CompanySummary[] = []
  for (const company of companies) {
    const value = metricValue(company, fiscalYear, key)
    if (value === null) {
      missing.push(company)
    } else {
      ranked.push({ company, value })
    }
  }
  ranked.sort((a, b) => (highFirst ? b.value - a.value : a.value - b.value))
  return { ranked, missing }
}
