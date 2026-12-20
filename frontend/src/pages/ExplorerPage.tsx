import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { fetchCompanies } from '../api.ts'
import ExplorerChart from '../components/ExplorerChart.tsx'
import MetricSelect from '../components/MetricSelect.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { sectorsOf } from '../companyList.ts'
import { DEFAULT_X_METRIC, DEFAULT_Y_METRIC, explorerPoints } from '../explorer.ts'
import { DEFAULT_FISCAL_YEAR, getMetric, type MetricKey } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'

function ExplorerPage() {
  const [companies, setCompanies] = useState<CompanySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [xKey, setXKey] = useState<MetricKey>(DEFAULT_X_METRIC)
  const [yKey, setYKey] = useState<MetricKey>(DEFAULT_Y_METRIC)
  const [fiscalYear, setFiscalYear] = useState(DEFAULT_FISCAL_YEAR)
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

  const { points, missing } = explorerPoints(companies, fiscalYear, xKey, yKey)

  return (
    <section>
      <h1>Chart Explorer</h1>
      <p className="page-intro">Choose two metrics and see where every company stands.</p>
      <div className="controls">
        <MetricSelect label="X axis" value={xKey} onChange={setXKey} />
        <MetricSelect label="Y axis" value={yKey} onChange={setYKey} />
        <YearSelect value={fiscalYear} onChange={setFiscalYear} />
      </div>
      <div className="panel">
        <h2 className="panel-title">
          {getMetric(yKey).label} vs {getMetric(xKey).label.toLowerCase()}, FY{fiscalYear}
        </h2>
        <p className="panel-subtitle muted">One dot per company, coloured by sector</p>
        <ExplorerChart
          points={points}
          sectors={sectorsOf(companies)}
          xMetric={getMetric(xKey)}
          yMetric={getMetric(yKey)}
          onSelect={(ticker) => navigate(`/companies/${ticker}`)}
        />
        {missing.length > 0 && (
          <p className="footnote">
            No value for FY{fiscalYear}: {missing.map((company) => company.name).join(', ')}.
          </p>
        )}
      </div>
      <p className="footnote">Click a dot to open the company.</p>
    </section>
  )
}

export default ExplorerPage
