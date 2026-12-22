import { useNavigate, useOutletContext, useSearchParams } from 'react-router'
import type { AppContext } from '../appContext.ts'
import ExplorerChart from '../components/ExplorerChart.tsx'
import InfoTip from '../components/InfoTip.tsx'
import MetricSelect from '../components/MetricSelect.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { sectorsOf } from '../companyList.ts'
import { DEFAULT_X_METRIC, DEFAULT_Y_METRIC, explorerPoints } from '../explorer.ts'
import { getMetric, type MetricKey } from '../metrics.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'
import { readMetric, readYear, withParam, yearParam } from '../viewParams.ts'

function ExplorerPage() {
  const { companies, companiesError } = useOutletContext<AppContext>()
  // The view lives in the address (?…), so reload, back button and links keep it; replace: no new history entry per click
  const [params, setParams] = useSearchParams()
  const update = (name: string, value: string | null) =>
    setParams((current) => withParam(current, name, value), { replace: true })
  const xKey = readMetric(params, 'x', DEFAULT_X_METRIC)
  const yKey = readMetric(params, 'y', DEFAULT_Y_METRIC)
  const fiscalYear = readYear(params)
  const setXKey = (key: MetricKey) => update('x', key === DEFAULT_X_METRIC ? null : key)
  const setYKey = (key: MetricKey) => update('y', key === DEFAULT_Y_METRIC ? null : key)
  const setFiscalYear = (year: number) => update('year', yearParam(year))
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
      {/* Title and intro on the left, the controls on the right (below them on narrow screens) */}
      <header className="page-head">
        <div className="page-title">
          <h1>Chart Explorer</h1>
          <p className="page-intro">Choose two metrics and see where every company stands.</p>
        </div>
        <div className="controls">
          <MetricSelect label="X axis" value={xKey} onChange={setXKey} />
          <MetricSelect label="Y axis" value={yKey} onChange={setYKey} />
          <YearSelect value={fiscalYear} onChange={setFiscalYear} />
        </div>
      </header>
      <div className="panel">
        <h2 className="panel-title">
          {getMetric(yKey).label} vs {getMetric(xKey).label.toLowerCase()}, FY{fiscalYear}
          <InfoTip
            title="The dashed lines"
            notes={['Dashed lines: the median of each axis, so top right is above the median on both.']}
          />
        </h2>
        <p className="panel-subtitle muted">One dot per company, coloured by sector · click a dot to open the company</p>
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
    </section>
  )
}

export default ExplorerPage
