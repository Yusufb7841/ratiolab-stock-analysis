import { addTransitionType, startTransition, useState } from 'react'
import { Link, useOutletContext, useSearchParams } from 'react-router'
import type { AppContext } from '../appContext.ts'
import CompaniesTable from '../components/CompaniesTable.tsx'
import EmptyState from '../components/EmptyState.tsx'
import InfoTip from '../components/InfoTip.tsx'
import SearchBox from '../components/SearchBox.tsx'
import SectorSelect from '../components/SectorSelect.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { DEFAULT_SORT, filterCompanies, nextSort, sectorsOf, sortCompanies, type Sort } from '../companyList.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'
import { REMOVE_ROW } from '../transitions.ts'
import { readYear, withParam, yearParam } from '../viewParams.ts'

interface CompaniesPageProps {
  /** true: the Watchlist page, the same table limited to the starred companies (only the year can be chosen) */
  onlyWatched?: boolean
}

/** The Companies page, and with onlyWatched the Watchlist page. */
function CompaniesPage({ onlyWatched = false }: CompaniesPageProps) {
  const { companies, companiesError, watchlist, toggleWatch } = useOutletContext<AppContext>()
  // On the Watchlist a removed star is a transition of type "remove-row": the table lets the row fade out and the
  // rows below move up, instead of the row vanishing at once
  const removeSmoothly = (ticker: string) =>
    startTransition(() => {
      addTransitionType(REMOVE_ROW)
      toggleWatch(ticker)
    })
  // The view lives in the address (?…), so reload, back button and links keep it; replace: no new history entry per click
  const [params, setParams] = useSearchParams()
  const update = (name: string, value: string | null) =>
    setParams((current) => withParam(current, name, value), { replace: true })
  // Search and sector back to "all" in one step (two separate updates could overwrite each other)
  const clearFilters = () =>
    setParams((current) => withParam(withParam(current, 'q', null), 'sector', null), { replace: true })
  const fiscalYear = readYear(params)
  const search = params.get('q') ?? ''
  const sector = params.get('sector') ?? ''
  const setFiscalYear = (year: number) => update('year', yearParam(year))
  const setSearch = (text: string) => update('q', text)
  const setSector = (name: string) => update('sector', name)
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT)

  if (companiesError) {
    return <ErrorState what="The companies" detail={companiesError} />
  }
  if (!companies) {
    return <LoadingState text="Loading the companies…" />
  }

  // Worked out on every render from the state above, so it is never stored twice.
  // On the Watchlist page only starred companies are shown; tickers that are not in the data are simply never matched.
  const listed = onlyWatched ? companies.filter((company) => watchlist.includes(company.ticker)) : companies
  const visibleCompanies = sortCompanies(filterCompanies(listed, search, sector), sort, fiscalYear)

  return (
    <section>
      {/* Title and intro on the left, the controls on the right (below them on narrow screens) */}
      <header className="page-head">
        <div className="page-title">
          <h1>
            {onlyWatched ? 'Watchlist' : 'All companies'}
            <InfoTip title="About these numbers" notes={['Market cap is estimated.', 'N/A: not available in the dataset.']} />
          </h1>
          <p className="page-intro">
            {onlyWatched
              ? 'The companies you starred, with key metrics for the selected fiscal year. The list is saved in this browser.'
              : 'All companies with key metrics for the selected fiscal year. Click ☆ to add a company to your watchlist.'}
          </p>
        </div>
        <div className="controls">
          {!onlyWatched && <SearchBox value={search} onChange={setSearch} />}
          {!onlyWatched && <SectorSelect sectors={sectorsOf(companies)} value={sector} onChange={setSector} />}
          <YearSelect value={fiscalYear} onChange={setFiscalYear} />
        </div>
      </header>
      {onlyWatched && visibleCompanies.length >= 2 && (
        <p className="list-actions">
          {/* Up to three starred companies, in the order of the table */}
          <Link to={`/compare?${visibleCompanies.slice(0, 3).map((c) => `c=${c.ticker}`).join('&')}`} className="action-link">
            Compare {visibleCompanies.length > 3 ? 'the first three' : 'these'}
          </Link>
        </p>
      )}
      {visibleCompanies.length === 0 && onlyWatched && (
        <EmptyState
          picture="watchlist"
          title="Your watchlist is empty"
          actions={
            <Link to="/companies" className="state-button">
              Browse companies
            </Link>
          }
        >
          Click ☆ next to a company in the list or on its page, and it is collected here.
        </EmptyState>
      )}
      {visibleCompanies.length === 0 && !onlyWatched && (
        <EmptyState
          picture="search"
          title="No company matches"
          actions={
            <button type="button" className="state-button" onClick={clearFilters}>
              Show all companies
            </button>
          }
        >
          Try another name or ticker, or another sector.
        </EmptyState>
      )}
      {visibleCompanies.length > 0 && (
        <CompaniesTable
          companies={visibleCompanies}
          fiscalYear={fiscalYear}
          sort={sort}
          onSort={(key) => setSort(nextSort(sort, key))}
          watchlist={watchlist}
          onToggleWatch={onlyWatched ? removeSmoothly : toggleWatch}
          animateRemoval={onlyWatched}
        />
      )}
    </section>
  )
}

export default CompaniesPage
