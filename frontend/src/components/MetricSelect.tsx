import { METRIC_GROUPS, metricsInGroup, type MetricKey } from '../metrics.ts'

interface MetricSelectProps {
  /** The text above the dropdown; "Metric" if not given */
  label?: string
  value: MetricKey
  onChange: (key: MetricKey) => void
}

/** A dropdown of all metrics, grouped like the tables: Size, Performance, Valuation. */
function MetricSelect({ label = 'Metric', value, onChange }: MetricSelectProps) {
  return (
    <label className="control">
      <span>{label}</span>
      {/* The options only contain metric keys, so the value is always a MetricKey. */}
      <select value={value} onChange={(event) => onChange(event.target.value as MetricKey)}>
        {METRIC_GROUPS.map((group) => (
          <optgroup key={group.key} label={group.label}>
            {metricsInGroup(group.key).map((metric) => (
              <option key={metric.key} value={metric.key}>
                {metric.label}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  )
}

export default MetricSelect
