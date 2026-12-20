import { useEffect, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import type { AppContext } from '../appContext.ts'
import { fetchCompanies } from '../api.ts'
import CompaniesTable from '../components/CompaniesTable.tsx'
import SearchBox from '../components/SearchBox.tsx'
import SectorSelect from '../components/SectorSelect.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { DEFAULT_SORT, filterCompanies, nextSort, sectorsOf, sortCompanies, type Sort } from '../companyList.ts'
import { DEFAULT_FISCAL_YEAR } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'
import { ErrorState, LoadingState } from '../components/PageState.tsx'

interface CompaniesPageProps {
  /** true: the Watchlist page, the same table limited to the starred companies (only the year can be chosen) */
  onlyWatched?: boolean
}

/** The Companies page, and with onlyWatched the Watchlist page. */
function CompaniesPage({ onlyWatched = false }: CompaniesPageProps) {
  const { watchlist, toggleWatch } = useOutletContext<AppContext>()
  const [companies, setCompanies] = useState<CompanySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fiscalYear, setFiscalYear] = useState(DEFAULT_FISCAL_YEAR)
  const [search, setSearch] = useState('')
  const [sector, setSector] = useState('')
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT)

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

  // Worked out on every render from the state above, so it is never stored twice.
  // On the Watchlist page only starred companies are shown; tickers that are not in the data are simply never matched.
  const listed = onlyWatched ? companies.filter((company) => watchlist.includes(company.ticker)) : companies
  const visibleCompanies = sortCompanies(filterCompanies(listed, search, sector), sort, fiscalYear)

  return (
    <section>
      <h1>{onlyWatched ? 'Watchlist' : 'Companies'}</h1>
      <p className="page-intro">
        {onlyWatched
          ? 'The companies you starred, with key metrics for the selected fiscal year. The list is saved in this browser.'
          : 'All companies with key metrics for the selected fiscal year. Click ☆ to add a company to your watchlist.'}
      </p>
      <div className="controls">
        {!onlyWatched && <SearchBox value={search} onChange={setSearch} />}
        {!onlyWatched && <SectorSelect sectors={sectorsOf(companies)} value={sector} onChange={setSector} />}
        <YearSelect value={fiscalYear} onChange={setFiscalYear} />
      </div>
      {visibleCompanies.length === 0 && onlyWatched && (
        <p className="empty">
          Your watchlist is empty. Click ☆ next to a company on the <Link to="/companies">Companies</Link> page or on
          a company page.
        </p>
      )}
      {visibleCompanies.length === 0 && !onlyWatched && <p className="empty">No company matches your search.</p>}
      {visibleCompanies.length > 0 && (
        <CompaniesTable
          companies={visibleCompanies}
          fiscalYear={fiscalYear}
          sort={sort}
          onSort={(key) => setSort(nextSort(sort, key))}
          watchlist={watchlist}
          onToggleWatch={toggleWatch}
        />
      )}
      <p className="footnote">Market cap is estimated. N/A: not available in the dataset.</p>
    </section>
  )
}

export default CompaniesPage
