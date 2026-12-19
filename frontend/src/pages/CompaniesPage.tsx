import { useEffect, useState } from 'react'
import { fetchCompanies } from '../api.ts'
import type { CompanySummary } from '../types.ts'

function CompaniesPage() {
  const [companies, setCompanies] = useState<CompanySummary[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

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
      <h1>Companies</h1>
      <ul className="company-list">
        {companies.map((company) => (
          <li key={company.ticker}>
            <strong>{company.name}</strong>
            <span className="ticker">{company.ticker}</span>
            <span className="sector">{company.sector}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default CompaniesPage
