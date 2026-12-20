import { Fragment } from 'react'
import { Link } from 'react-router'
import { bestPositions } from '../compare.ts'
import { formatMetric, METRIC_GROUPS, metricsInGroup, metricValue } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'

interface CompareMatrixProps {
  /** The picked companies in dropdown order */
  companies: CompanySummary[]
  fiscalYear: number
}

/**
 * One row per metric, one column per company, in the groups Size, Performance and Valuation.
 * Only the performance group highlights the better value.
 */
function CompareMatrix({ companies, fiscalYear }: CompareMatrixProps) {
  return (
    <div className="table-wrap">
      <table className="table compare-table">
        <thead>
          <tr>
            <th>Metric</th>
            {companies.map((company, position) => (
              // The bar on top has the colour of the company's dropdown (blue, orange, teal); the charts use the same colours.
              <th key={company.ticker} className="num company-col" style={{ borderTopColor: `var(--c${position + 1})` }}>
                <Link to={`/companies/${company.ticker}`} className="company-link">
                  {company.name}
                </Link>
                <span className="ticker">{company.ticker}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {METRIC_GROUPS.map((group) => {
            const metrics = metricsInGroup(group.key)
            const highlighted = metrics.some((metric) => metric.direction !== 0)
            return (
              <Fragment key={group.key}>
                <tr className="group-row">
                  <th colSpan={companies.length + 1}>
                    {group.label}
                    {highlighted && <span className="group-note"> · better value highlighted</span>}
                  </th>
                </tr>
                {metrics.map((metric) => {
                  const values = companies.map((company) => metricValue(company, fiscalYear, metric.key))
                  const best = bestPositions(values, metric.direction)
                  return (
                    <tr key={metric.key}>
                      <td>
                        {metric.label}
                        {metric.direction === -1 && <span className="metric-hint">lower is better</span>}
                      </td>
                      {values.map((value, position) => {
                        const isBest = best.includes(position)
                        return (
                          <td key={companies[position].ticker} className={value === null ? 'num na' : 'num'}>
                            {/* The better value gets a rounded "pill" with bold text, so it is not marked by colour alone. */}
                            <span className={isBest ? 'best' : undefined}>{formatMetric(metric.kind, value)}</span>
                            {isBest && <span className="visually-hidden"> (better)</span>}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default CompareMatrix
