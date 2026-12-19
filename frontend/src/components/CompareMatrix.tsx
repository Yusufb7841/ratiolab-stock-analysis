import { Link } from 'react-router'
import { bestPositions } from '../compare.ts'
import { formatMetric, METRICS, metricValue } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'

interface CompareMatrixProps {
  /** The picked companies in dropdown order */
  companies: CompanySummary[]
  fiscalYear: number
}

/** One row per metric, one column per company. The better value is highlighted where the direction is clear. */
function CompareMatrix({ companies, fiscalYear }: CompareMatrixProps) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Metric</th>
            {companies.map((company, position) => (
              <th key={company.ticker} className="num">
                {/* The colour of the company's dropdown (blue, orange, teal); the charts use the same colours. */}
                <span className="dot" style={{ background: `var(--c${position + 1})` }} />{' '}
                <Link to={`/companies/${company.ticker}`} className="company-link">
                  {company.name}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {METRICS.map((metric) => {
            const values = companies.map((company) => metricValue(company, fiscalYear, metric.key))
            const best = bestPositions(values, metric.direction)
            return (
              <tr key={metric.key}>
                <td>{metric.label}</td>
                {values.map((value, position) => {
                  const isBest = best.includes(position)
                  const classes = ['num', value === null ? 'na' : '', isBest ? 'best' : ''].filter(Boolean).join(' ')
                  return (
                    <td key={companies[position].ticker} className={classes}>
                      {formatMetric(metric.kind, value)}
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
  )
}

export default CompareMatrix
