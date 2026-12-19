import { useEffect, useState } from 'react'
import { fetchCompanies } from '../api.ts'
import CompaniesTable from '../components/CompaniesTable.tsx'
import YearSelect from '../components/YearSelect.tsx'
import { DEFAULT_FISCAL_YEAR } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'

function CompaniesPage() {
  const [companies, setCompanies] = useState<CompanySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fiscalYear, setFiscalYear] = useState(DEFAULT_FISCAL_YEAR)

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

  return (
    <section>
      <div className="page-header">
        <h1>Companies</h1>
        <YearSelect value={fiscalYear} onChange={setFiscalYear} />
      </div>
      <CompaniesTable companies={companies} fiscalYear={fiscalYear} />
      <p className="footnote">Market cap is estimated. N/A: not available in the dataset.</p>
    </section>
  )
}

export default CompaniesPage
