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

/**
 * Where the value axis of the ranking chart starts: at 0, or below zero when a value is negative. Rounded outwards to
 * 1, 2, 3 or 5 × a power of ten (−10 %, not −6.5 %), and at least an eighth of the whole range, so its label does not
 * crowd the "0" label. The company names stand left of this start, so they never sit on a negative bar.
 */
export function axisStart(values: number[]): number {
  const lowest = Math.min(0, ...values)
  if (lowest === 0) return 0
  const highest = Math.max(0, ...values)
  const room = Math.max(-lowest, (highest - lowest) / 8)
  const power = 10 ** Math.floor(Math.log10(room))
  // the first round step that covers the room (the tiny tolerance absorbs rounding errors such as 5 × 0.01)
  const factor = [1, 2, 3, 5, 10].find((f) => f * power >= room - 1e-12) ?? 10
  return -factor * power
}

