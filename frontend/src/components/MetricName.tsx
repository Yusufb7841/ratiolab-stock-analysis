import { useId } from 'react'
import { getMetric, type MetricKey } from '../metrics.ts'

interface MetricNameProps {
  metricKey: MetricKey
}

/**
 * A metric name that opens its explanation when clicked: meaning, formula and how to read the value.
 * The faint dotted underline shows that there is more to see. It uses the browser's popover feature:
 * the name is a button that points to the card (popoverTarget), and the browser opens the card,
 * closes it on a click outside or Esc, and shows it above everything else. No React state is needed.
 */
function MetricName({ metricKey }: MetricNameProps) {
  const metric = getMetric(metricKey)
  // A unique id per name, because the same metric can appear several times on one page
  const cardId = useId()
  return (
    <>
      <button type="button" className="metric-name" popoverTarget={cardId} title="Click for an explanation">
        {metric.label}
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

export default MetricName
