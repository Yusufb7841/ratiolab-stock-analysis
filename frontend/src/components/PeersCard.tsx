import { Link } from 'react-router'
import { formatMetric, getMetric, metricValue, type MetricKey } from '../metrics.ts'
import { peersToCompare, sectorPeers } from '../peers.ts'
import { priceChangeIn } from '../prices.ts'
import type { Company, CompanySummary } from '../types.ts'
import { yearParam } from '../viewParams.ts'
import ChangeLabel from './ChangeLabel.tsx'
import CompanyBadge from './CompanyBadge.tsx'

const COLUMNS: MetricKey[] = ['estimatedMarketCap', 'netMargin', 'peRatio']

interface PeersCardProps {
  company: Company
  /** All companies (loaded once by App); null while loading */
  companies: CompanySummary[] | null
  fiscalYear: number
}

/**
 * The company next to the other companies of its sector: a few key numbers of one fiscal year and the price change
 * in that year. The company itself is in the list and highlighted, so it can be compared at a glance.
 */
function PeersCard({ company, companies, fiscalYear }: PeersCardProps) {
  if (!companies) return null
  const peers = sectorPeers(companies, company.ticker, company.sector, fiscalYear)
  // c=…&c=… for the companies; the year only when it is not the default one (viewParams.ts)
  const year = yearParam(fiscalYear)
  const compareParams = [...peersToCompare(peers, company.ticker).map((ticker) => `c=${ticker}`), ...(year ? [`year=${year}`] : [])].join('&')

  return (
    <div className="panel">
      <div className="chart-header">
        <div>
          <h2 className="panel-title">Same sector: {company.sector}</h2>
          <p className="panel-subtitle muted">FY{fiscalYear}, the largest company first</p>
        </div>
        {peers.length > 1 && (
          <Link to={`/compare?${compareParams}`} className="action-link">
            Compare these
          </Link>
        )}
      </div>
      {peers.length === 1 ? (
        <p className="muted">No other company from this sector is in the data.</p>
      ) : (
        <div className="peers-wrap">
          <table className="table peers-table">
            <thead>
              <tr>
                <th>Company</th>
                {COLUMNS.map((key) => (
                  <th key={key} className="num">
                    {getMetric(key).label}
                  </th>
                ))}
                <th className="num">Price {fiscalYear}</th>
              </tr>
            </thead>
            <tbody>
              {peers.map((peer) => {
                const self = peer.ticker === company.ticker
                const change = priceChangeIn(peer, fiscalYear)
                return (
                  <tr key={peer.ticker} className={self ? 'peer-self' : undefined}>
                    <td>
                      <div className="company-with-badge">
                        <CompanyBadge ticker={peer.ticker} sector={peer.sector} />
                        <div className="company-cell">
                          {self ? (
                            <span className="company-link">{peer.name}</span>
                          ) : (
                            <Link to={`/companies/${peer.ticker}`} className="company-link">
                              {peer.name}
                            </Link>
                          )}
                          <span className="ticker">{self ? `${peer.ticker} · this company` : peer.ticker}</span>
                        </div>
                      </div>
                    </td>
                    {COLUMNS.map((key) => {
                      const value = metricValue(peer, fiscalYear, key)
                      return (
                        <td key={key} className={value === null ? 'num na' : 'num'}>
                          {formatMetric(getMetric(key).kind, value)}
                        </td>
                      )
                    })}
                    <td className="num">{change === null ? <span className="na">N/A</span> : <ChangeLabel change={change} />}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default PeersCard
