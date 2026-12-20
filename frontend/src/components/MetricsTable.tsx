import { previousYear } from '../calculation.ts'
import { formatDate } from '../format.ts'
import { METRIC_GROUPS, metricsInGroup } from '../metrics.ts'
import type { Company, FinancialYear } from '../types.ts'
import { betterChange, yearChange } from '../yearChange.ts'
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
 * Each value from the second year on is compared with the previous fiscal year: a green pill with ▲/▼ when it
 * changed for the better, a red one when it changed for the worse (yearChange.ts).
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
                      {/* Lower counts as better for debt-to-equity and, over the years, for the P/E ratio */}
                      {betterChange(metric) === -1 && <span className="metric-hint">lower is better</span>}
                    </td>
                    {financialYears.map((year) => {
                      const previous = previousYear(financialYears, year)
                      const change = previous && yearChange(metric, year[metric.key], previous[metric.key], previous.fiscalYear)
                      return (
                        <td key={year.fiscalYear} className={year[metric.key] === null ? 'num na' : 'num'}>
                          {change ? (
                            <span className={`year-change ${change.tone}`} title={change.description}>
                              <span className="year-arrow" aria-hidden="true">
                                {change.arrow}
                              </span>
                              <CalculationDetails metricKey={metric.key} company={company} year={year} previous={previous} />
                              <span className="visually-hidden"> ({change.description})</span>
                            </span>
                          ) : (
                            <CalculationDetails metricKey={metric.key} company={company} year={year} previous={previous} />
                          )}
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
