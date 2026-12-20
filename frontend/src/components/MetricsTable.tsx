import { previousYear } from '../calculation.ts'
import { formatDate } from '../format.ts'
import { METRIC_GROUPS, metricsInGroup } from '../metrics.ts'
import type { Company, FinancialYear } from '../types.ts'
import CalculationDetails from './CalculationDetails.tsx'
import MetricName from './MetricName.tsx'

interface MetricsTableProps {
  company: Company
  /** All fiscal years of the company, sorted by year */
  financialYears: FinancialYear[]
}

/**
 * All metrics of one company: one card with the fiscal years, then one card per metric group
 * (Size, Performance, Valuation); one column per fiscal year. A click on a value shows its calculation.
 */
function MetricsTable({ company, financialYears }: MetricsTableProps) {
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
                <span className="column-hint">click a name or value for details</span>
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
                    {financialYears.map((year) => (
                      <td key={year.fiscalYear} className={year[metric.key] === null ? 'num na' : 'num'}>
                        <CalculationDetails
                          metricKey={metric.key}
                          company={company}
                          year={year}
                          previous={previousYear(financialYears, year)}
                        />
                      </td>
                    ))}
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
