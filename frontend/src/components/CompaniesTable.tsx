import type { Sort, SortKey } from '../companyList.ts'
import { formatMetric, getMetric, metricValue, type MetricKey } from '../metrics.ts'
import { priceChangeIn, yearPrices } from '../prices.ts'
import type { CompanySummary } from '../types.ts'
import CompanyBadge from './CompanyBadge.tsx'
import CompanyGlide from './CompanyGlide.tsx'
import GlideLink from './GlideLink.tsx'
import SortableHeader from './SortableHeader.tsx'
import Sparkline from './Sparkline.tsx'
import WatchButton from './WatchButton.tsx'

// The key metrics shown as columns
const COLUMNS: MetricKey[] = ['estimatedMarketCap', 'revenue', 'netMargin', 'roe', 'peRatio']

interface CompaniesTableProps {
  /** Already filtered and sorted by the page */
  companies: CompanySummary[]
  fiscalYear: number
  sort: Sort
  onSort: (key: SortKey) => void
  /** The starred tickers and what a click on a star does */
  watchlist: string[]
  onToggleWatch: (ticker: string) => void
}

function CompaniesTable({ companies, fiscalYear, sort, onSort, watchlist, onToggleWatch }: CompaniesTableProps) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th className="star-col">
              <span className="visually-hidden">Watchlist</span>
            </th>
            <SortableHeader label="Company" sortKey="name" sort={sort} onSort={onSort} />
            {COLUMNS.map((key) => (
              <SortableHeader key={key} label={getMetric(key).label} sortKey={key} sort={sort} onSort={onSort} numeric />
            ))}
            {/* The price during the calendar year of the selected fiscal year, like on the Dashboard */}
            <SortableHeader label={`Price ${fiscalYear}`} sortKey="priceChange" sort={sort} onSort={onSort} numeric />
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <tr key={company.ticker}>
              <td className="star-col">
                <WatchButton
                  ticker={company.ticker}
                  watched={watchlist.includes(company.ticker)}
                  onToggle={onToggleWatch}
                />
              </td>
              <td>
                <div className="company-with-badge">
                  <CompanyGlide ticker={company.ticker} part="badge">
                    <CompanyBadge ticker={company.ticker} sector={company.sector} />
                  </CompanyGlide>
                  <div className="company-cell">
                    <CompanyGlide ticker={company.ticker} part="name">
                      <GlideLink to={`/companies/${company.ticker}`} className="company-link">
                        {company.name}
                      </GlideLink>
                    </CompanyGlide>
                    {/* Ticker and sector under the name: a separate sector column made the table too wide */}
                    <span className="ticker">
                      {company.ticker} · {company.sector}
                    </span>
                  </div>
                </div>
              </td>
              {COLUMNS.map((key) => {
                const value = metricValue(company, fiscalYear, key)
                return (
                  <td key={key} className={value === null ? 'num na' : 'num'}>
                    {formatMetric(getMetric(key).kind, value)}
                  </td>
                )
              })}
              <td className="num">
                <Sparkline values={yearPrices(company, fiscalYear)} change={priceChangeIn(company, fiscalYear)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default CompaniesTable
