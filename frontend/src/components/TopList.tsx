import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { RankedCompany } from '../rankings.ts'
import CompanyBadge from './CompanyBadge.tsx'

interface TopListProps {
  title: string
  subtitle: string
  entries: RankedCompany[]
  /** How the value at the end of each row is shown, e.g. as money or as a price change */
  renderValue: (value: number) => ReactNode
  /** The colour of the thin bar under a row, e.g. 'var(--accent)' */
  barColor: (value: number) => string
}

/**
 * A short numbered list of companies with one value each; every row opens the company.
 * A thin bar under each row shows its value relative to the largest one in the list.
 */
function TopList({ title, subtitle, entries, renderValue, barColor }: TopListProps) {
  const largest = Math.max(...entries.map((entry) => Math.abs(entry.value)))

  return (
    <section className="panel">
      <h2 className="panel-title">{title}</h2>
      <p className="panel-subtitle muted">{subtitle}</p>
      <ol className="top-list">
        {entries.map((entry, index) => (
          <li key={entry.company.ticker}>
            <Link to={`/companies/${entry.company.ticker}`} className="top-item">
              <span className="top-rank">{index + 1}</span>
              <CompanyBadge ticker={entry.company.ticker} sector={entry.company.sector} />
              <span className="top-name">
                {entry.company.name}
                <span className="ticker">{entry.company.ticker}</span>
              </span>
              <span className="top-value">{renderValue(entry.value)}</span>
              <span className="top-bar">
                <span
                  style={{ width: `${(Math.abs(entry.value) / largest) * 100}%`, background: barColor(entry.value) }}
                />
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default TopList
