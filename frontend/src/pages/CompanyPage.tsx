import { useEffect, useState } from 'react'
import { Link, useOutletContext, useParams } from 'react-router'
import type { AppContext } from '../appContext.ts'
import { fetchCompany, fetchFinancials, fetchPrices, NotFoundError } from '../api.ts'
import ChangeLabel from '../components/ChangeLabel.tsx'
import CompanySkeleton from '../components/CompanySkeleton.tsx'
import EmptyState from '../components/EmptyState.tsx'
import CompanyBadge from '../components/CompanyBadge.tsx'
import CompanyGlide from '../components/CompanyGlide.tsx'
import GlideLink from '../components/GlideLink.tsx'
import InfoTip from '../components/InfoTip.tsx'
import FinancialChart from '../components/FinancialChart.tsx'
import MetricsTable from '../components/MetricsTable.tsx'
import PriceChart from '../components/PriceChart.tsx'
import WatchButton from '../components/WatchButton.tsx'
import { formatPrice } from '../format.ts'
import { formatMetric, getMetric, latestValue, type MetricKey } from '../metrics.ts'
import { priceChange, pricesInRange } from '../prices.ts'
import { STATEMENTS } from '../statements.ts'
import type { Company, FinancialYear, PricePoint } from '../types.ts'
import { ErrorState } from '../components/PageState.tsx'

// The route component. It reads the ticker from the URL, e.g. "AAPL" in /companies/AAPL.
// key={ticker} makes React treat every ticker as a new component with fresh state, so nothing from the
// previous company (data, "not found") is left over when the URL changes from one company to another.
function CompanyPage() {
  const { ticker = '' } = useParams()
  return <CompanyDetails key={ticker} ticker={ticker} />
}

interface CompanyDetailsProps {
  ticker: string
}

function CompanyDetails({ ticker }: CompanyDetailsProps) {
  const { companies, watchlist, toggleWatch } = useOutletContext<AppContext>()
  const known = companies?.find((entry) => entry.ticker === ticker) ?? null
  const [company, setCompany] = useState<Company | null>(null)
  const [financialYears, setFinancialYears] = useState<FinancialYear[]>([])
  const [prices, setPrices] = useState<PricePoint[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Ignore the answer if the page was closed before it arrived.
    let ignore = false
    // The three requests run at the same time; the page waits for all of them.
    Promise.all([fetchCompany(ticker), fetchFinancials(ticker), fetchPrices(ticker)])
      .then(([companyData, financialYearsData, pricesData]) => {
        if (!ignore) {
          setCompany(companyData)
          setFinancialYears(financialYearsData)
          setPrices(pricesData)
        }
      })
      .catch((err: unknown) => {
        if (ignore) return
        if (err instanceof NotFoundError) {
          setNotFound(true)
        } else {
          setError(err instanceof Error ? err.message : 'Unknown error')
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [ticker])

  if (notFound) {
    return (
      <EmptyState
        picture="lost"
        title="Company not found"
        level={1}
        actions={
          <Link to="/companies" className="state-button">
            Go to the company list
          </Link>
        }
      >
        There is no company with the ticker {ticker} in RatioLab.
      </EmptyState>
    )
  }
  if (!loading && (error || !company)) {
    return <ErrorState what="The company" detail={error ?? 'No data'} />
  }
  // Name, sector and badge are already known from the company list, so the header is shown at once; only the rest
  // waits for the details. (The header has to be there right away for the badge to glide in from the list.)
  const head = company ?? known
  if (!head) {
    return <CompanySkeleton />
  }

  return (
    <section>
      <p className="back-link">
        <GlideLink to="/companies">← Companies</GlideLink>
      </p>
      <CompanyHead company={head} watched={watchlist.includes(head.ticker)} onToggleWatch={toggleWatch} />
      {loading || !company ? (
        <CompanySkeleton withHead={false} />
      ) : (
        <>
          <CompanyTiles financialYears={financialYears} prices={prices} />
          <PriceChart prices={prices} />

          <h2>
            Metrics by fiscal year
            <InfoTip
              title="Reading the colours"
              notes={[
                "Colours compare each value with the company's previous fiscal year: green = changed for the better, red = for the worse (for the same company over time, growth counts as better, and a fall for debt-to-equity).",
                'Grey: the first year, no change, or the P/E ratio, where neither direction is clearly better.',
                'Fiscal years as reported by the company, so the period end differs between companies.',
                'Market cap is estimated. N/A: not available in the dataset.',
              ]}
            />
          </h2>
          <MetricsTable company={company} financialYears={financialYears} />

          <h2>Financial statements</h2>
          <div className="chart-grid">
            {STATEMENTS.map((statement) => (
              <FinancialChart key={statement.title} statement={statement} financialYears={financialYears} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

interface CompanyHeadProps {
  company: Company
  watched: boolean
  onToggleWatch: (ticker: string) => void
}

/** Badge, name, sector and the two actions. Badge and name glide in from the list the company was opened from. */
function CompanyHead({ company, watched, onToggleWatch }: CompanyHeadProps) {
  return (
    <div className="company-head">
      <div className="company-identity">
        <CompanyGlide ticker={company.ticker} part="badge">
          <CompanyBadge ticker={company.ticker} sector={company.sector} large />
        </CompanyGlide>
        <div>
          <CompanyGlide ticker={company.ticker} part="name">
            <h1 className="company-title">
              {company.name} <span className="ticker">{company.ticker}</span>
            </h1>
          </CompanyGlide>
          <p className="muted company-meta">
            {company.sector}
            {company.subIndustry && ` · ${company.subIndustry}`}
          </p>
        </div>
      </div>
      <div className="head-actions">
        {/* Opens Compare with this company in the first column (the address carries the choice) */}
        <Link to={`/compare?c=${company.ticker}`} className="action-link">
          Compare
        </Link>
        <WatchButton ticker={company.ticker} watched={watched} onToggle={onToggleWatch} large />
      </div>
    </div>
  )
}

export default CompanyPage

/** The metrics shown as tiles at the top of a company page, each from the newest fiscal year that has a value. */
const TILE_METRICS: MetricKey[] = ['estimatedMarketCap', 'netMargin', 'peRatio']

/**
 * Key numbers at the top of the company page, styled like the Dashboard tiles: the last share price (its date is in
 * the price chart right below), then three metrics.
 */
function CompanyTiles({ financialYears, prices }: { financialYears: FinancialYear[]; prices: PricePoint[] }) {
  const lastPrice = prices.length > 0 ? prices[prices.length - 1] : null
  // The same change as the price chart shows for its default range (1Y)
  const yearChange = priceChange(pricesInRange(prices, '1Y'))
  return (
    <div className="stat-tiles">
      {lastPrice && (
        <div className="stat-tile">
          <p className="stat-label">Share price</p>
          <p className="stat-value">{formatPrice(lastPrice.close)}</p>
          <p className="stat-note">{yearChange !== null && <ChangeLabel change={yearChange} />} over 1 year</p>
        </div>
      )}
      {TILE_METRICS.map((key) => {
        const metric = getMetric(key)
        const latest = latestValue(financialYears, key)
        return (
          <div key={key} className="stat-tile">
            <p className="stat-label">{metric.label}</p>
            <p className="stat-value">{formatMetric(metric.kind, latest ? latest.value : null)}</p>
            <p className="stat-note">{latest ? `FY${latest.fiscalYear}` : 'Not available in the dataset'}</p>
          </div>
        )
      })}
    </div>
  )
}

