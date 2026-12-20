import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { previousYear } from '../calculation.ts'
import { bestPositions } from '../compare.ts'
import { formatMetric, METRIC_GROUPS, metricsInGroup, metricValue } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'
import CalculationDetails from './CalculationDetails.tsx'
import MetricName from './MetricName.tsx'

interface CompareMatrixProps {
  /** The picked companies in dropdown order */
  companies: CompanySummary[]
  fiscalYear: number
}

/** Each company is a lane in the colour of its dropdown (blue, orange, teal); the charts use the same colours. */
function laneStyle(position: number): CSSProperties {
  return { '--company-color': `var(--c${position + 1})` } as CSSProperties
}

/**
 * One card with the company names, then one card per metric group (Size, Performance, Valuation).
 * Only the performance group highlights the better value.
 */
function CompareMatrix({ companies, fiscalYear }: CompareMatrixProps) {
  // The same column widths in every card, so the columns line up from card to card.
  const columns = (
    <colgroup>
      <col className="label-col" />
      {companies.map((company) => (
        <col key={company.ticker} />
      ))}
    </colgroup>
  )

  return (
    <div className="metric-cards lanes">
      <div className="table-wrap">
        <table className="table">
          {columns}
          <thead>
            <tr>
              <th>
                Metric
                <span className="column-hint">click a name or value for details</span>
              </th>
              {companies.map((company, position) => (
                <th key={company.ticker} className="num lane" style={laneStyle(position)}>
                  <Link to={`/companies/${company.ticker}`} className="company-link">
                    {company.name}
                  </Link>
                  <span className="ticker">{company.ticker}</span>
                </th>
              ))}
            </tr>
          </thead>
        </table>
      </div>

      {METRIC_GROUPS.map((group) => {
        const metrics = metricsInGroup(group.key)
        const highlighted = metrics.some((metric) => metric.direction !== 0)
        return (
          <section key={group.key}>
            <h3 className="group-title">
              {group.label}
              {highlighted && <span className="group-badge">better value highlighted</span>}
            </h3>
            <div className="table-wrap">
              <table className="table">
                {columns}
                <tbody>
                  {metrics.map((metric) => {
                    const values = companies.map((company) => metricValue(company, fiscalYear, metric.key))
                    const best = bestPositions(values, metric.direction)
                    return (
                      <tr key={metric.key}>
                        <td>
                          <MetricName metricKey={metric.key} />
                          {metric.direction === -1 && <span className="metric-hint">lower is better</span>}
                        </td>
                        {values.map((value, position) => {
                          const isBest = best.includes(position)
                          const company = companies[position]
                          // The company's data for the chosen year; a company without that year shows a plain N/A
                          const year = company.financialYears.find((entry) => entry.fiscalYear === fiscalYear)
                          return (
                            <td
                              key={companies[position].ticker}
                              className={value === null ? 'num lane na' : 'num lane'}
                              style={laneStyle(position)}
                            >
                              {/* The better value gets a pill in the lane's colour with bold text, not colour alone. */}
                              <span className={isBest ? 'best' : undefined}>
                                {year ? (
                                  <CalculationDetails
                                    metricKey={metric.key}
                                    company={company}
                                    year={year}
                                    previous={previousYear(company.financialYears, year)}
                                  />
                                ) : (
                                  formatMetric(metric.kind, value)
                                )}
                              </span>
                              {isBest && <span className="visually-hidden"> (better)</span>}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default CompareMatrix
