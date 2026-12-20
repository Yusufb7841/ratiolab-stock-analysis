import { useId } from 'react'
import { getMetric, type MetricKey } from '../metrics.ts'

interface MetricInfoProps {
  metricKey: MetricKey
}

/**
 * The ⓘ next to a metric name. A click opens a small card with the meaning, the formula and how to read the value.
 * It uses the browser's popover feature: the button points to the card (popoverTarget), and the browser opens it,
 * closes it on a click outside or Esc, and shows it above everything else. No React state is needed.
 */
function MetricInfo({ metricKey }: MetricInfoProps) {
  const metric = getMetric(metricKey)
  // A unique id per ⓘ, because the same metric can appear several times on one page
  const cardId = useId()
  return (
    <>
      <button type="button" className="info-button" popoverTarget={cardId} aria-label={`About ${metric.label}`}>
        i
      </button>
      <div id={cardId} popover="auto" className="metric-info-card">
        <button type="button" className="info-close" popoverTarget={cardId} popoverTargetAction="hide" aria-label="Close">
          ×
        </button>
        <h3>{metric.label}</h3>
        <p>{metric.meaning}</p>
        <p className="info-label">Formula</p>
        <p className="info-formula">{metric.formula}</p>
        <p className="info-label">How to read it</p>
        <p>{metric.howToRead}</p>
      </div>
    </>
  )
}

export default MetricInfo
