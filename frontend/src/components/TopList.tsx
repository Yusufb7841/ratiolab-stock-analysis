import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { RankedCompany } from '../rankings.ts'

interface TopListProps {
  title: string
  subtitle: string
  entries: RankedCompany[]
  /** How the value at the end of each row is shown, e.g. as money or as a price change */
  renderValue: (value: number) => ReactNode
}

/** A short numbered list of companies with one value each; every row opens the company. */
function TopList({ title, subtitle, entries, renderValue }: TopListProps) {
  return (
    <section className="panel">
      <h2 className="panel-title">{title}</h2>
      <p className="panel-subtitle muted">{subtitle}</p>
      <ol className="top-list">
        {entries.map((entry, index) => (
          <li key={entry.company.ticker}>
            <Link to={`/companies/${entry.company.ticker}`} className="top-item">
              <span className="top-rank">{index + 1}</span>
              <span className="top-name">
                {entry.company.name}
                <span className="ticker">{entry.company.ticker}</span>
              </span>
              <span className="top-value">{renderValue(entry.value)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default TopList
