import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { fetchCompany, fetchFinancials, fetchPrices, NotFoundError } from '../api.ts'
import FinancialChart from '../components/FinancialChart.tsx'
import MetricsTable from '../components/MetricsTable.tsx'
import PriceChart from '../components/PriceChart.tsx'
import { STATEMENTS } from '../statements.ts'
import type { Company, FinancialYear, PricePoint } from '../types.ts'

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

  if (loading) {
    return <p>Loading…</p>
  }
  if (notFound) {
    return (
      <section>
        <h1>Company not found</h1>
        <p>
          There is no company with the ticker {ticker}. <Link to="/companies">Go to the company list</Link>.
        </p>
      </section>
    )
  }
  if (error || !company) {
    return <p className="error">The company could not be loaded. {error}</p>
  }

  return (
    <section>
      <p className="back-link">
        <Link to="/companies">← Companies</Link>
      </p>
      <h1 className="company-title">
        {company.name} <span className="ticker">{company.ticker}</span>
      </h1>
      <p className="muted company-meta">
        {company.sector}
        {company.subIndustry && ` · ${company.subIndustry}`}
      </p>

      <h2>Price</h2>
      <PriceChart prices={prices} />

      <h2>Metrics by fiscal year</h2>
      <MetricsTable company={company} financialYears={financialYears} />
      <p className="footnote">
        Colours compare each value with the company's previous fiscal year: green = changed for the better, red = for the
        worse (for the same company over time, growth counts as better, and a fall for debt-to-equity). Grey: the first
        year, no change, or the P/E ratio, where neither direction is clearly better. Fiscal years as reported by the
        company, so the period end differs between companies. Market cap is estimated. N/A: not available in the dataset.
      </p>

      <h2>Financial statements</h2>
      <div className="chart-grid">
        {STATEMENTS.map((statement) => (
          <FinancialChart key={statement.title} statement={statement} financialYears={financialYears} />
        ))}
      </div>
    </section>
  )
}

export default CompanyPage
