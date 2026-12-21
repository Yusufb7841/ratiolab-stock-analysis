import { useNavigate, useOutletContext, useSearchParams } from 'react-router'
import type { AppContext } from '../appContext.ts'
import ChangeLabel from '../components/ChangeLabel.tsx'
import MarketMap from '../components/MarketMap.tsx'
import TopList from '../components/TopList.tsx'
import InfoTip from '../components/InfoTip.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { sectorsOf } from '../companyList.ts'
import { bestPriceChanges, dashboardStats, largestCompanies, marketMap } from '../dashboard.ts'
import { formatMoney, formatMoneyShort, formatPercent } from '../format.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'
import { readYear, withParam, yearParam } from '../viewParams.ts'

/** The start page: three key numbers, the market map and the two top-3 lists, all for one year. */
function DashboardPage() {
  const { companies, companiesError } = useOutletContext<AppContext>()
  // The view lives in the address (?…), so reload, back button and links keep it; replace: no new history entry per click
  const [params, setParams] = useSearchParams()
  const update = (name: string, value: string | null) =>
    setParams((current) => withParam(current, name, value), { replace: true })
  const year = readYear(params)
  const setYear = (next: number) => update('year', yearParam(next))
  const navigate = useNavigate()

  if (companiesError) {
    return <ErrorState what="The companies" detail={companiesError} />
  }
  if (!companies) {
    return <LoadingState text="Loading the companies…" />
  }

  const map = marketMap(companies, year)
  const stats = dashboardStats(map)
  const boxCount = map.sectors.reduce((count, sector) => count + sector.companies.length, 0)

  return (
    <section>
      {/* Title and intro on the left, the controls on the right (below them on narrow screens) */}
      <header className="page-head">
        <div className="page-title">
          <h1>Dashboard</h1>
          <p className="page-intro">
            {companies.length} S&amp;P 500 companies from {sectorsOf(companies).length} sectors at a glance.
          </p>
        </div>
        <div className="controls">
          <YearSelect value={year} onChange={setYear} />
        </div>
      </header>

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
          <h2 className="panel-title">
            Market map
            <InfoTip
              title="Reading the map"
              notes={[
                `Box size: estimated market cap, FY${year}.`,
                `Colour: price change in ${year}, last closing price of ${year} compared with the last one of ${year - 1} (split-adjusted, dividends not included). Stronger colour from 10% up or down.`,
              ]}
            />
          </h2>
          <p className="panel-subtitle muted">
            Box size: market cap · colour: price change in {year} · click a box to open the company
          </p>
          <MarketMap sectors={map.sectors} year={year} onSelect={(ticker) => navigate(`/companies/${ticker}`)} />
          {map.missing.length > 0 && (
            <p className="footnote">
              No market cap for FY{year}: {map.missing.map((company) => company.name).join(', ')}.
            </p>
          )}
        </div>
        <div className="dashboard-side">
          <TopList
            title="Largest companies"
            subtitle={`Estimated market cap, FY${year}`}
            entries={largestCompanies(companies, year)}
            renderValue={(value) => formatMoney(value)}
            barColor={() => 'var(--accent)'}
            // only this list: Microsoft can be in both lists, and a glide name must be unique on the page
            glide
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
