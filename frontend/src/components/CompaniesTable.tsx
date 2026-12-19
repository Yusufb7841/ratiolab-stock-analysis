import { formatMetric, getMetric, metricValue, type MetricKey } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'

// The key metrics shown as columns
const COLUMNS: MetricKey[] = ['estimatedMarketCap', 'revenue', 'netMargin', 'roe', 'peRatio']

interface CompaniesTableProps {
  companies: CompanySummary[]
  fiscalYear: number
}

function CompaniesTable({ companies, fiscalYear }: CompaniesTableProps) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Sector</th>
            {COLUMNS.map((key) => (
              <th key={key} className="num">
                {getMetric(key).label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <tr key={company.ticker}>
              <td>
                <strong>{company.name}</strong> <span className="ticker">{company.ticker}</span>
              </td>
              <td className="muted">{company.sector}</td>
              {COLUMNS.map((key) => {
                const value = metricValue(company, fiscalYear, key)
                return (
                  <td key={key} className={value === null ? 'num na' : 'num'}>
                    {formatMetric(getMetric(key).kind, value)}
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

export default CompaniesTable
