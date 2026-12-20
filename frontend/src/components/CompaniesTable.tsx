import { Link } from 'react-router'
import type { Sort, SortKey } from '../companyList.ts'
import { formatMetric, getMetric, metricValue, type MetricKey } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'
import SortableHeader from './SortableHeader.tsx'

// The key metrics shown as columns
const COLUMNS: MetricKey[] = ['estimatedMarketCap', 'revenue', 'netMargin', 'roe', 'peRatio']

interface CompaniesTableProps {
  /** Already filtered and sorted by the page */
  companies: CompanySummary[]
  fiscalYear: number
  sort: Sort
  onSort: (key: SortKey) => void
}

function CompaniesTable({ companies, fiscalYear, sort, onSort }: CompaniesTableProps) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <SortableHeader label="Company" sortKey="name" sort={sort} onSort={onSort} />
            <SortableHeader label="Sector" sortKey="sector" sort={sort} onSort={onSort} />
            {COLUMNS.map((key) => (
              <SortableHeader
                key={key}
                label={getMetric(key).label}
                sortKey={key}
                sort={sort}
                onSort={onSort}
                numeric
                infoMetric={key}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <tr key={company.ticker}>
              <td className="company-cell">
                <Link to={`/companies/${company.ticker}`} className="company-link">
                  {company.name}
                </Link>
                <span className="ticker">{company.ticker}</span>
              </td>
              <td className="muted wrap">{company.sector}</td>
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
