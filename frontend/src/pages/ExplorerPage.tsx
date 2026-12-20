import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router'
import type { AppContext } from '../appContext.ts'
import ExplorerChart from '../components/ExplorerChart.tsx'
import MetricSelect from '../components/MetricSelect.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { sectorsOf } from '../companyList.ts'
import { DEFAULT_X_METRIC, DEFAULT_Y_METRIC, explorerPoints } from '../explorer.ts'
import { DEFAULT_FISCAL_YEAR, getMetric, type MetricKey } from '../metrics.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'

function ExplorerPage() {
  const { companies, companiesError } = useOutletContext<AppContext>()
  const [xKey, setXKey] = useState<MetricKey>(DEFAULT_X_METRIC)
  const [yKey, setYKey] = useState<MetricKey>(DEFAULT_Y_METRIC)
  const [fiscalYear, setFiscalYear] = useState(DEFAULT_FISCAL_YEAR)
  const navigate = useNavigate()

  if (companiesError) {
    return <ErrorState what="The companies" detail={companiesError} />
  }
  if (!companies) {
    return <LoadingState text="Loading the companies…" />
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
