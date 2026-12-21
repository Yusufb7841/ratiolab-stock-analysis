import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { RankedCompany } from '../rankings.ts'
import CompanyBadge from './CompanyBadge.tsx'
import CompanyGlide from './CompanyGlide.tsx'
import GlideLink from './GlideLink.tsx'

interface TopListProps {
  title: string
  subtitle: string
  entries: RankedCompany[]
  /** How the value at the end of each row is shown, e.g. as money or as a price change */
  renderValue: (value: number) => ReactNode
  /** The colour of the thin bar under a row, e.g. 'var(--accent)' */
  barColor: (value: number) => string
  /** Badge and name glide to the company page when a row is clicked (only one list per page may do this) */
  glide?: boolean
}

/**
 * A short numbered list of companies with one value each; every row opens the company.
 * A thin bar under each row shows its value relative to the largest one in the list.
 */
function TopList({ title, subtitle, entries, renderValue, barColor, glide = false }: TopListProps) {
  const largest = Math.max(...entries.map((entry) => Math.abs(entry.value)))
  // With glide, a click opens the company as a glide change (GlideLink); otherwise a plain link
  const RowLink = glide ? GlideLink : Link

  return (
    <section className="panel">
      <h2 className="panel-title">{title}</h2>
      <p className="panel-subtitle muted">{subtitle}</p>
      <ol className="top-list">
        {entries.map((entry, index) => (
          <li key={entry.company.ticker}>
            <RowLink to={`/companies/${entry.company.ticker}`} className="top-item">
              <span className="top-rank">{index + 1}</span>
              <CompanyGlide ticker={entry.company.ticker} part="badge" enabled={glide}>
                <CompanyBadge ticker={entry.company.ticker} sector={entry.company.sector} />
              </CompanyGlide>
              <CompanyGlide ticker={entry.company.ticker} part="name" enabled={glide}>
                <span className="top-name">
                  {entry.company.name}
                  <span className="ticker">{entry.company.ticker}</span>
                </span>
              </CompanyGlide>
              <span className="top-value">{renderValue(entry.value)}</span>
              <span className="top-bar">
                <span
                  style={{ width: `${(Math.abs(entry.value) / largest) * 100}%`, background: barColor(entry.value) }}
                />
              </span>
            </RowLink>
          </li>
        ))}
      </ol>
    </section>
  )
}

export default TopList
