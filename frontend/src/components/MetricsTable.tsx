import { formatDate } from '../format.ts'
import { formatMetric, METRIC_GROUPS, metricsInGroup } from '../metrics.ts'
import type { FinancialYear } from '../types.ts'
import MetricName from './MetricName.tsx'

interface MetricsTableProps {
  financialYears: FinancialYear[]
}

/**
 * All metrics of one company: one card with the fiscal years, then one card per metric group
 * (Size, Performance, Valuation); one column per fiscal year.
 */
function MetricsTable({ financialYears }: MetricsTableProps) {
  // The same column widths in every card, so the columns line up from card to card.
  const columns = (
    <colgroup>
      <col className="label-col" />
      {financialYears.map((year) => (
        <col key={year.fiscalYear} />
      ))}
    </colgroup>
  )

  return (
    <div className="metric-cards year-cards">
      <div className="table-wrap">
        <table className="table">
          {columns}
          <thead>
            <tr>
              <th>
                Metric
                <span className="column-hint">click a name for details</span>
              </th>
              {financialYears.map((year) => (
                <th key={year.fiscalYear} className="num">
                  FY{year.fiscalYear}
                  <span className="period-end">ends {formatDate(year.periodEnd)}</span>
                </th>
              ))}
            </tr>
          </thead>
        </table>
      </div>

      {METRIC_GROUPS.map((group) => (
        <section key={group.key}>
          <h3 className="group-title">{group.label}</h3>
          <div className="table-wrap">
            <table className="table">
              {columns}
              <tbody>
                {metricsInGroup(group.key).map((metric) => (
                  <tr key={metric.key}>
                    <td>
                      <MetricName metricKey={metric.key} />
                    </td>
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
        </section>
      ))}
    </div>
  )
}

export default MetricsTable
