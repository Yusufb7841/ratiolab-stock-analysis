import type { Metric } from '../metrics.ts'

interface MetricExplanationProps {
  metric: Metric
}

/** The explanation of one metric: name, meaning, formula and how to read it. Used in the card and on Rankings. */
function MetricExplanation({ metric }: MetricExplanationProps) {
  return (
    <div className="metric-explanation">
      <h3>{metric.label}</h3>
      <p>{metric.meaning}</p>
      <p className="info-label">Formula</p>
      <p className="info-formula">{metric.formula}</p>
      <p className="info-label">How to read it</p>
      <p>{metric.howToRead}</p>
    </div>
  )
}

export default MetricExplanation
