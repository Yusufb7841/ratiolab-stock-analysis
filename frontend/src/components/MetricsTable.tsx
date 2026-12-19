import { formatMetric, METRICS } from '../metrics.ts'
import type { FinancialYear } from '../types.ts'

interface MetricsTableProps {
  financialYears: FinancialYear[]
}

/** All metrics of one company: one row per metric, one column per fiscal year. */
function MetricsTable({ financialYears }: MetricsTableProps) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Metric</th>
            {financialYears.map((year) => (
              <th key={year.fiscalYear} className="num">
                FY{year.fiscalYear}
                <span className="period-end">ends {year.periodEnd}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {METRICS.map((metric) => (
            <tr key={metric.key}>
              <td>{metric.label}</td>
              {financialYears.map((year) => {
                const value = year[metric.key]
                return (
                  <td key={year.fiscalYear} className={value === null ? 'num na' : 'num'}>
                    {formatMetric(metric.kind, value)}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default MetricsTable
