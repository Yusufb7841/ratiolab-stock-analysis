// The change of a metric against the company's previous fiscal year, shown as a green or red value in the
// company's metrics table. A plain function, so it can be tested without React.
import { formatMetric, type Metric } from './metrics.ts'

export type ChangeTone = 'better' | 'worse'

export interface YearChange {
  arrow: '▲' | '▼'
  tone: ChangeTone
  /** For the tooltip and screen readers, e.g. "Higher than FY2014 (35.4%), better" */
  description: string
}

/**
 * Which change counts as better for one company over time: 1 = a rise, -1 = a fall.
 * Performance metrics use their direction from metrics.ts. Every other metric gets one too (the user's choice,
 * 20 Dec 2026): for the same company, growth of an amount counts as better, and a falling P/E ratio (cheaper).
 * This is different from comparing companies (Compare page), where size and P/E have no better direction.
 */
export function betterChange(metric: Metric): 1 | -1 {
  if (metric.direction !== 0) {
    return metric.direction
  }
  return metric.group === 'valuation' ? -1 : 1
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
  const improved = betterChange(metric) === 1 ? higher : !higher
  const tone: ChangeTone = improved ? 'better' : 'worse'
  return {
    arrow: higher ? '▲' : '▼',
    tone,
    description: `${higher ? 'Higher' : 'Lower'} than FY${previousFiscalYear} (${formatMetric(metric.kind, previousValue)}), ${tone}`,
  }
}
