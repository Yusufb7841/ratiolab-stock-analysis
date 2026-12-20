// The change of a metric against the company's previous fiscal year, shown as a green, red or grey pill in the
// company's metrics table. A plain function, so it can be tested without React.
import { formatMetric, type Metric } from './metrics.ts'

/** neutral: a change without a better direction (the P/E ratio) */
export type ChangeTone = 'better' | 'worse' | 'neutral'

export interface YearChange {
  arrow: '▲' | '▼'
  tone: ChangeTone
  /** For the tooltip and screen readers, e.g. "Higher than FY2014 (35.4%), better" (no judgement when neutral) */
  description: string
}

/**
 * Which change counts as better for one company over time: 1 = a rise, -1 = a fall, 0 = neither.
 * Performance metrics use their direction from metrics.ts. For the same company, growth of an amount counts as better
 * too (the user's choice, 20 Dec 2026), unlike when comparing companies (Compare page), where size says nothing
 * about quality. The P/E ratio has no better direction: a fall can mean "cheaper" or "investors expect trouble".
 */
export function betterChange(metric: Metric): 1 | -1 | 0 {
  if (metric.direction !== 0) {
    return metric.direction
  }
  return metric.group === 'size' ? 1 : 0
}

/**
 * Compares a value with the one of the previous fiscal year. Null when one of them is N/A or when both look the same
 * in the table (e.g. both "21.6%"), because a colour between two equal-looking numbers would only confuse.
 */
export function yearChange(
  metric: Metric,
  value: number | null,
  previousValue: number | null,
  previousFiscalYear: number,
): YearChange | null {
  if (value === null || previousValue === null) {
    return null
  }
  if (formatMetric(metric.kind, value) === formatMetric(metric.kind, previousValue)) {
    return null
  }
  const higher = value > previousValue
  const better = betterChange(metric)
  let tone: ChangeTone = 'neutral'
  if (better !== 0) {
    const improved = better === 1 ? higher : !higher
    tone = improved ? 'better' : 'worse'
  }
  const comparison = `${higher ? 'Higher' : 'Lower'} than FY${previousFiscalYear} (${formatMetric(metric.kind, previousValue)})`
  return {
    arrow: higher ? '▲' : '▼',
    tone,
    description: tone === 'neutral' ? comparison : `${comparison}, ${tone}`,
  }
}
