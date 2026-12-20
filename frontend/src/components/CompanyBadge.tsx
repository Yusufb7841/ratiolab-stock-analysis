import type { CSSProperties } from 'react'
import { badgeLetters, sectorColor } from '../sectors.ts'

interface CompanyBadgeProps {
  ticker: string
  sector: string
  /** large: the company page header; otherwise the size for tables and lists */
  large?: boolean
}

/**
 * A small square with the first two ticker letters, tinted in the sector's colour, shown instead of a company logo
 * (logos are the companies' trademarks and would need an outside source). Decoration only: the name is always next
 * to it, so screen readers skip it.
 */
function CompanyBadge({ ticker, sector, large = false }: CompanyBadgeProps) {
  const style = { '--sector': `var(${sectorColor(sector)})` } as CSSProperties
  return (
    <span className={large ? 'company-badge large' : 'company-badge'} style={style} aria-hidden="true">
      {badgeLetters(ticker)}
    </span>
  )
}

export default CompanyBadge
