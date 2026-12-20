// The change of a metric against the company's previous fiscal year, shown as ▲/▼ in the metrics table.
// A plain function, so it can be tested without React.
import { formatMetric, type Metric } from './metrics.ts'

/** better/worse only for metrics with a better direction (performance); neutral for size and valuation */
export type ChangeTone = 'better' | 'worse' | 'neutral'

export interface YearChange {
  arrow: '▲' | '▼'
  tone: ChangeTone
  /** For the tooltip and screen readers, e.g. "Higher than FY2014 (21.6%), better" */
  description: string
}

/**
 * Compares a value with the one of the previous fiscal year. Null when one of them is N/A or when both look the same
 * in the table (e.g. both "21.6%"), because an arrow between two equal-looking numbers would only confuse.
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
  let tone: ChangeTone = 'neutral'
  if (metric.direction !== 0) {
    // direction 1: higher is better; direction -1: lower is better
    const improved = metric.direction === 1 ? higher : !higher
    tone = improved ? 'better' : 'worse'
  }
  const comparison = `${higher ? 'Higher' : 'Lower'} than FY${previousFiscalYear} (${formatMetric(metric.kind, previousValue)})`
  return {
    arrow: higher ? '▲' : '▼',
    tone,
    description: tone === 'neutral' ? comparison : `${comparison}, ${tone}`,
  }
}
