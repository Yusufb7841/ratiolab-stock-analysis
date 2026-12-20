import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { fetchCompanies } from '../api.ts'
import ChangeLabel from '../components/ChangeLabel.tsx'
import MarketMap from '../components/MarketMap.tsx'
import TopList from '../components/TopList.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { sectorsOf } from '../companyList.ts'
import { bestPriceChanges, dashboardStats, largestCompanies, marketMap } from '../dashboard.ts'
import { formatMoney, formatMoneyShort, formatPercent } from '../format.ts'
import { DEFAULT_FISCAL_YEAR } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'

/** The start page: three key numbers, the market map and the two top-3 lists, all for one year. */
function DashboardPage() {
  const [companies, setCompanies] = useState<CompanySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [year, setYear] = useState(DEFAULT_FISCAL_YEAR)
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
    return <LoadingState text="Loading the companies…" />
  }
  if (error) {
    return <ErrorState what="The companies" detail={error} />
  }

  const map = marketMap(companies, year)
  const stats = dashboardStats(map)
  const boxCount = map.sectors.reduce((count, sector) => count + sector.companies.length, 0)

  return (
    <section>
      <h1>Dashboard</h1>
      <p className="page-intro">
        {companies.length} S&amp;P 500 companies from {sectorsOf(companies).length} sectors at a glance.
      </p>
      <div className="controls">
        <YearSelect value={year} onChange={setYear} />
      </div>

      <div className="stat-tiles">
        <div className="stat-tile">
          <p className="stat-label">Total market cap</p>
          <p className="stat-value">{formatMoneyShort(stats.totalMarketCap)}</p>
          <p className="stat-note">
            {boxCount} companies, FY{year} (estimated)
          </p>
        </div>
        <div className="stat-tile">
          <p className="stat-label">Prices rose in {year}</p>
          <p className="stat-value">
            {stats.rose} of {stats.withChange}
          </p>
          <p className="stat-note">Closing price at the end of the year vs the year before</p>
        </div>
        {stats.largestSector && (
          <div className="stat-tile">
            <p className="stat-label">Largest sector</p>
            <p className="stat-value stat-value-text">{stats.largestSector.sector}</p>
            <p className="stat-note">{formatPercent(stats.largestSector.share)} of the total market cap</p>
          </div>
        )}
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <h2 className="panel-title">Market map</h2>
          <p className="panel-subtitle muted">
            Box size: estimated market cap FY{year} · colour: price change in {year}, stronger colour from 10% up or down
          </p>
          <MarketMap sectors={map.sectors} year={year} onSelect={(ticker) => navigate(`/companies/${ticker}`)} />
          {map.missing.length > 0 && (
            <p className="footnote">
              No market cap for FY{year}: {map.missing.map((company) => company.name).join(', ')}.
            </p>
          )}
          <p className="footnote">
            Price change in {year}: last closing price of {year} compared with the last one of {year - 1}{' '}
            (split-adjusted, dividends not included). Click a box to open the company.
          </p>
        </div>
        <div className="dashboard-side">
          <TopList
            title="Largest companies"
            subtitle={`Estimated market cap, FY${year}`}
            entries={largestCompanies(companies, year)}
            renderValue={(value) => formatMoney(value)}
            barColor={() => 'var(--accent)'}
          />
          <TopList
            title="Best price change"
            subtitle={`During ${year}`}
            entries={bestPriceChanges(companies, year)}
            renderValue={(value) => <ChangeLabel change={value} />}
            barColor={(value) => (value >= 0 ? 'var(--pos)' : 'var(--neg)')}
          />
        </div>
      </div>
    </section>
  )
}

export default DashboardPage
