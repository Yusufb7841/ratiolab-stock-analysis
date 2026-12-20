import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { fetchCompanies } from '../api.ts'
import ChangeLabel from '../components/ChangeLabel.tsx'
import MarketMap from '../components/MarketMap.tsx'
import TopList from '../components/TopList.tsx'
import { bestPriceChanges, DASHBOARD_YEAR, largestCompanies, marketMap } from '../dashboard.ts'
import { formatMoney } from '../format.ts'
import type { CompanySummary } from '../types.ts'

/** The start page: all companies at a glance in the market map, next to the two top-3 lists. */
function DashboardPage() {
  const [companies, setCompanies] = useState<CompanySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    // Ignore the answer if the page was closed before it arrived.
    let ignore = false
    fetchCompanies()
      .then((data) => {
        if (!ignore) setCompanies(data)
      })
      .catch((err: unknown) => {
        if (!ignore) setError(err instanceof Error ? err.message : 'Unknown error')
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [])

  if (loading) {
    return <p>Loading…</p>
  }
  if (error) {
    return <p className="error">The companies could not be loaded. {error}</p>
  }

  const map = marketMap(companies)

  return (
    <section>
      <h1>Dashboard</h1>
      <p className="page-intro">Ten S&amp;P 500 companies from four sectors at a glance.</p>
      <div className="dashboard-grid">
        <div className="panel">
          <h2 className="panel-title">Market map</h2>
          <p className="panel-subtitle muted">
            Box size: estimated market cap FY{DASHBOARD_YEAR} · colour: price change in 2016
          </p>
          <MarketMap sectors={map.sectors} onSelect={(ticker) => navigate(`/companies/${ticker}`)} />
          {map.missing.length > 0 && (
            <p className="footnote">
              No market cap for FY{DASHBOARD_YEAR}: {map.missing.map((company) => company.name).join(', ')}.
            </p>
          )}
          <p className="footnote">
            Price change from 30 Dec 2015 to 30 Dec 2016: split-adjusted closing prices, dividends not included. Click
            a box to open the company.
          </p>
        </div>
        <div className="dashboard-side">
          <TopList
            title="Largest companies"
            subtitle={`Estimated market cap, FY${DASHBOARD_YEAR}`}
            entries={largestCompanies(companies)}
            renderValue={(value) => formatMoney(value)}
          />
          <TopList
            title="Best price change"
            subtitle="30 Dec 2015 – 30 Dec 2016"
            entries={bestPriceChanges(companies)}
            renderValue={(value) => <ChangeLabel change={value} />}
          />
        </div>
      </div>
    </section>
  )
}

export default DashboardPage
