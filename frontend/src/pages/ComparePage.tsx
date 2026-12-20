import { useEffect, useState } from 'react'
import { fetchCompanies } from '../api.ts'
import CompanySelect from '../components/CompanySelect.tsx'
import CompareMatrix from '../components/CompareMatrix.tsx'
import MetricHistoryChart from '../components/MetricHistoryChart.tsx'
import PerformanceChart from '../components/PerformanceChart.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { DEFAULT_PICKS, pickedCompanies } from '../compare.ts'
import { DEFAULT_FISCAL_YEAR } from '../metrics.ts'
import { DEFAULT_PRICE_RANGE, type PriceRange } from '../prices.ts'
import type { CompanySummary } from '../types.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'

function ComparePage() {
  const [companies, setCompanies] = useState<CompanySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // One ticker per dropdown; the third may be '' (none)
  const [picks, setPicks] = useState<string[]>(DEFAULT_PICKS)
  const [fiscalYear, setFiscalYear] = useState(DEFAULT_FISCAL_YEAR)
  // In the page, so the chosen range stays when a company is changed
  const [range, setRange] = useState<PriceRange>(DEFAULT_PRICE_RANGE)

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

  function changePick(slot: number, ticker: string) {
    setPicks(picks.map((current, index) => (index === slot ? ticker : current)))
  }

  const picked = pickedCompanies(companies, picks)

  return (
    <section>
      <h1>Compare</h1>
      <p className="page-intro">Put up to three companies side by side.</p>
      <div className="controls compare-controls">
        {picks.map((ticker, slot) => (
          <CompanySelect
            key={slot}
            label={slot === 2 ? 'Company 3 (optional)' : `Company ${slot + 1}`}
            companies={companies}
            value={ticker}
            takenTickers={picks.filter((other, index) => index !== slot && other !== '')}
            optional={slot === 2}
            onChange={(newTicker) => changePick(slot, newTicker)}
          />
        ))}
        <YearSelect value={fiscalYear} onChange={setFiscalYear} />
      </div>
      <CompareMatrix companies={picked} fiscalYear={fiscalYear} />
      <p className="footnote">
        Only performance ratios are judged: the better value is highlighted (for debt-to-equity, the lower one). Amounts
        mostly show a company's size and a P/E can be read both ways, so they are not highlighted. Market cap is estimated.
        N/A: not available in the dataset.
      </p>

      {/* A new key when the picks change: the chart starts fresh and loads the prices of the new companies. */}
      <PerformanceChart
        key={picked.map((company) => company.ticker).join(',')}
        companies={picked}
        range={range}
        onRangeChange={setRange}
      />

      <MetricHistoryChart companies={picked} />
    </section>
  )
}

export default ComparePage
