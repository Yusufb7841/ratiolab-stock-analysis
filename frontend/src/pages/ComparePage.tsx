import { useState } from 'react'
import { useOutletContext, useSearchParams } from 'react-router'
import type { AppContext } from '../appContext.ts'
import CompareMatrix from '../components/CompareMatrix.tsx'
import InfoTip from '../components/InfoTip.tsx'
import MetricHistoryChart from '../components/MetricHistoryChart.tsx'
import PerformanceChart from '../components/PerformanceChart.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { pickedCompanies } from '../compare.ts'
import { DEFAULT_PRICE_RANGE, type PriceRange } from '../prices.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'
import { picksParam, readPicks, readYear, withList, withParam, yearParam } from '../viewParams.ts'

function ComparePage() {
  const { companies, companiesError } = useOutletContext<AppContext>()
  // The view lives in the address (?…), so reload, back button and links keep it; replace: no new history entry per click
  const [params, setParams] = useSearchParams()
  const update = (name: string, value: string | null) =>
    setParams((current) => withParam(current, name, value), { replace: true })
  const fiscalYear = readYear(params)
  const setFiscalYear = (year: number) => update('year', yearParam(year))
  // In the page, so the chosen range stays when a company is changed
  const [range, setRange] = useState<PriceRange>(DEFAULT_PRICE_RANGE)

  if (companiesError) {
    return <ErrorState what="The companies" detail={companiesError} />
  }
  if (!companies) {
    return <LoadingState text="Loading the companies…" />
  }

  // One ticker per column, from ?c=…&c=…; the third may be '' (none)
  const picks = readPicks(params, companies.map((company) => company.ticker))

  function changePick(slot: number, ticker: string) {
    const next = picksParam(picks.map((current, index) => (index === slot ? ticker : current)))
    setParams((current) => withList(current, 'c', next), { replace: true })
  }

  const picked = pickedCompanies(companies, picks)

  return (
    <section>
      {/* Title and intro on the left, the controls on the right (below them on narrow screens) */}
      <header className="page-head">
        <div className="page-title">
          <h1>
            Compare
            <InfoTip
              title="What is highlighted"
              notes={[
                'Only performance ratios are judged: the better value is highlighted (for debt-to-equity, the lower one).',
                "Amounts mostly show a company's size and a P/E can be read both ways, so they are not highlighted.",
                'Market cap is estimated. N/A: not available in the dataset.',
              ]}
            />
          </h1>
          <p className="page-intro">Put up to three companies side by side. Pick them in the coloured column headers.</p>
        </div>
        <div className="controls">
          <YearSelect value={fiscalYear} onChange={setFiscalYear} />
        </div>
      </header>
      {/* The companies are picked in the column headers of the matrix, so each picker sits above its values */}
      <CompareMatrix companies={companies} picks={picks} onPick={changePick} fiscalYear={fiscalYear} />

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
