import { useEffect, useState } from 'react'
import { fetchCompanies } from '../api.ts'
import CompaniesTable from '../components/CompaniesTable.tsx'
import SearchBox from '../components/SearchBox.tsx'
import SectorSelect from '../components/SectorSelect.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { DEFAULT_SORT, filterCompanies, nextSort, sectorsOf, sortCompanies, type Sort } from '../companyList.ts'
import { DEFAULT_FISCAL_YEAR } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'

function CompaniesPage() {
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
    return <p>Loading…</p>
  }
  if (error) {
    return <p className="error">The companies could not be loaded. {error}</p>
  }

  // Worked out on every render from the state above, so it is never stored twice.
  const visibleCompanies = sortCompanies(filterCompanies(companies, search, sector), sort, fiscalYear)

  return (
    <section>
      <h1>Companies</h1>
      <p className="page-intro">All ten companies with key metrics for the selected fiscal year.</p>
      <div className="controls">
        <SearchBox value={search} onChange={setSearch} />
        <SectorSelect sectors={sectorsOf(companies)} value={sector} onChange={setSector} />
        <YearSelect value={fiscalYear} onChange={setFiscalYear} />
      </div>
      {visibleCompanies.length === 0 ? (
        <p className="empty">No company matches your search.</p>
      ) : (
        <CompaniesTable
          companies={visibleCompanies}
          fiscalYear={fiscalYear}
          sort={sort}
          onSort={(key) => setSort(nextSort(sort, key))}
        />
      )}
      <p className="footnote">Market cap is estimated. N/A: not available in the dataset.</p>
    </section>
  )
}

export default CompaniesPage
