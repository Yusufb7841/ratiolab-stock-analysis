import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { fetchCompanies } from '../api.ts'
import MetricExplanation from '../components/MetricExplanation.tsx'
import MetricSelect from '../components/MetricSelect.tsx'
import RankingChart from '../components/RankingChart.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { DEFAULT_FISCAL_YEAR, getMetric, type MetricKey } from '../metrics.ts'
import { rankCompanies } from '../rankings.ts'
import type { CompanySummary } from '../types.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'

function RankingsPage() {
  const [companies, setCompanies] = useState<CompanySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [metricKey, setMetricKey] = useState<MetricKey>('netMargin')
  const [fiscalYear, setFiscalYear] = useState(DEFAULT_FISCAL_YEAR)
  const [highFirst, setHighFirst] = useState(true)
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

  const metric = getMetric(metricKey)
  const ranking = rankCompanies(companies, fiscalYear, metricKey, highFirst)

  return (
    <section>
      <h1>Rankings</h1>
      <p className="page-intro">All companies ordered by one metric.</p>
      <div className="controls">
        <MetricSelect value={metricKey} onChange={setMetricKey} />
        <YearSelect value={fiscalYear} onChange={setFiscalYear} />
        <div className="control-group">
          <span>Order</span>
          <div className="segmented" role="group" aria-label="Order">
            <button type="button" aria-pressed={highFirst} onClick={() => setHighFirst(true)}>
              High → low
            </button>
            <button type="button" aria-pressed={!highFirst} onClick={() => setHighFirst(false)}>
              Low → high
            </button>
          </div>
        </div>
      </div>

      <div className="rank-grid">
        <div className="panel">
          <h2 className="panel-title">
            {metric.label}, FY{fiscalYear}
          </h2>
          <p className="panel-subtitle muted">{highFirst ? 'Highest value first' : 'Lowest value first'}</p>
          <RankingChart metric={metric} ranked={ranking.ranked} onSelect={(ticker) => navigate(`/companies/${ticker}`)} />
          {ranking.missing.length > 0 && (
            <p className="footnote">
              No value for FY{fiscalYear}: {ranking.missing.map((company) => company.name).join(', ')}.
            </p>
          )}
        </div>
        <aside className="panel">
          <MetricExplanation metric={metric} />
        </aside>
      </div>
      <p className="footnote">
        The order shows which value is higher, not which company is better. Click a bar to open the company. Market cap
        is estimated.
      </p>
    </section>
  )
}

export default RankingsPage
