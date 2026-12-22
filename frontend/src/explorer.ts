// The Chart Explorer: one dot per company for two chosen metrics. Plain functions, so they can be tested without React.
import { metricValue, type MetricKey } from './metrics.ts'
import type { CompanySummary } from './types.ts'

/** Growth against profitability: a common first look at a group of companies. */
export const DEFAULT_X_METRIC: MetricKey = 'revenueGrowth'
export const DEFAULT_Y_METRIC: MetricKey = 'netMargin'

export interface ExplorerPoint {
  company: CompanySummary
  x: number
  y: number
}

export interface ExplorerData {
  /** Companies with both values: one dot each */
  points: ExplorerPoint[]
  /** Companies missing one of the two values in that year; named below the chart instead of a dot */
  missing: CompanySummary[]
}

/** The dots of the scatter chart for one fiscal year and two metrics. */
export function explorerPoints(
  companies: CompanySummary[],
  fiscalYear: number,
  xKey: MetricKey,
  yKey: MetricKey,
): ExplorerData {
  const points: ExplorerPoint[] = []
  const missing: CompanySummary[] = []
  for (const company of companies) {
    const x = metricValue(company, fiscalYear, xKey)
    const y = metricValue(company, fiscalYear, yKey)
    if (x === null || y === null) {
      missing.push(company)
    } else {
      points.push({ company, x, y })
    }
  }
  return { points, missing }
}

/**
 * The median: the middle value when sorted (the mean of the two middle values for an even count), null without values.
 * Used for the reference lines: half of the companies lie on each side, so the lines split the chart into four areas.
 * Not the average, because one far-out company (e.g. Apple's +27.9 % revenue growth in FY2015) would pull it away.
 */
export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

