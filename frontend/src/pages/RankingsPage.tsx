import { useNavigate, useOutletContext, useSearchParams } from 'react-router'
import type { AppContext } from '../appContext.ts'
import MetricExplanation from '../components/MetricExplanation.tsx'
import MetricSelect from '../components/MetricSelect.tsx'
import RankingChart from '../components/RankingChart.tsx'
import InfoTip from '../components/InfoTip.tsx'
import SegmentThumb from '../components/SegmentThumb.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { getMetric, type MetricKey } from '../metrics.ts'
import { DEFAULT_RANKING_METRIC, rankCompanies } from '../rankings.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'
import { readMetric, readYear, withParam, yearParam } from '../viewParams.ts'

function RankingsPage() {
  const { companies, companiesError } = useOutletContext<AppContext>()
  // The view lives in the address (?…), so reload, back button and links keep it; replace: no new history entry per click
  const [params, setParams] = useSearchParams()
  const update = (name: string, value: string | null) =>
    setParams((current) => withParam(current, name, value), { replace: true })
  const metricKey = readMetric(params, 'metric', DEFAULT_RANKING_METRIC)
  const fiscalYear = readYear(params)
  const highFirst = params.get('order') !== 'low'
  const setMetricKey = (key: MetricKey) => update('metric', key === DEFAULT_RANKING_METRIC ? null : key)
  const setFiscalYear = (year: number) => update('year', yearParam(year))
  const setHighFirst = (high: boolean) => update('order', high ? null : 'low')
  const navigate = useNavigate()

  if (companiesError) {
    return <ErrorState what="The companies" detail={companiesError} />
  }
  if (!companies) {
    return <LoadingState text="Loading the companies…" />
  }

  const metric = getMetric(metricKey)
  const ranking = rankCompanies(companies, fiscalYear, metricKey, highFirst)

  return (
    <section>
      {/* Title and intro on the left, the controls on the right (below them on narrow screens) */}
      <header className="page-head">
        <div className="page-title">
          <h1>Rankings</h1>
          <p className="page-intro">All companies ordered by one metric.</p>
        </div>
        <div className="controls">
          <MetricSelect value={metricKey} onChange={setMetricKey} />
          <YearSelect value={fiscalYear} onChange={setFiscalYear} />
          <div className="control-group">
            <span>Order</span>
            <div className="segmented" role="group" aria-label="Order">
              <SegmentThumb index={highFirst ? 0 : 1} count={2} />
              <button type="button" aria-pressed={highFirst} onClick={() => setHighFirst(true)}>
                High → low
              </button>
              <button type="button" aria-pressed={!highFirst} onClick={() => setHighFirst(false)}>
                Low → high
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="rank-grid">
        <div className="panel">
          <h2 className="panel-title">
            {metric.label}, FY{fiscalYear}
            <InfoTip
              title="Reading the ranking"
              notes={['The order shows which value is higher, not which company is better.', 'Market cap is estimated.']}
            />
          </h2>
          <p className="panel-subtitle muted">
            {highFirst ? 'Highest value first' : 'Lowest value first'} · click a bar to open the company
          </p>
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
    </section>
  )
}

export default RankingsPage
