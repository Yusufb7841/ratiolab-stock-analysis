// The Dashboard: the market map (treemap) and the two top-3 lists. Plain functions, so they can be tested without React.
import { sectorsOf } from './companyList.ts'
import { DEFAULT_FISCAL_YEAR, metricValue } from './metrics.ts'
import { rankCompanies, type RankedCompany } from './rankings.ts'
import type { CompanySummary } from './types.ts'

/** The box sizes use the market cap of FY2015, the latest fiscal year all ten companies have. */
export const DASHBOARD_YEAR = DEFAULT_FISCAL_YEAR

/** Price changes of 5 % or more (up or down) get the dark shade, smaller ones the light shade. */
export const STRONG_CHANGE = 0.05

export type ChangeShade = 'neg-strong' | 'neg-light' | 'pos-light' | 'pos-strong'

/** The four shades from the biggest fall to the biggest rise, with the CSS colour and the legend text. */
export const CHANGE_SHADES: { shade: ChangeShade; color: string; label: string }[] = [
  { shade: 'neg-strong', color: '--neg', label: '▼ ≤ −5%' },
  { shade: 'neg-light', color: '--neg-light', label: '▼ 0 to −5%' },
  { shade: 'pos-light', color: '--pos-light', label: '▲ 0 to +5%' },
  { shade: 'pos-strong', color: '--pos', label: '▲ ≥ +5%' },
]

/** The shade of a box: dark for a change of 5 % or more, light for a smaller one; exactly 0 counts as a rise. */
export function changeShade(change: number): ChangeShade {
  if (change >= STRONG_CHANGE) return 'pos-strong'
  if (change >= 0) return 'pos-light'
  if (change > -STRONG_CHANGE) return 'neg-light'
  return 'neg-strong'
}

export interface MapCompany {
  company: CompanySummary
  marketCap: number
  change: number | null
}

export interface MapSector {
  sector: string
  companies: MapCompany[]
}

export interface MarketMap {
  /** One group per sector with one box per company */
  sectors: MapSector[]
  /** Companies without a market cap in DASHBOARD_YEAR: their box size is unknown, so they are named below the map */
  missing: CompanySummary[]
}

/** The boxes of the market map, grouped by sector (sectors without any box are left out). */
export function marketMap(companies: CompanySummary[]): MarketMap {
  const sectors: MapSector[] = []
  const missing: CompanySummary[] = []
  for (const sector of sectorsOf(companies)) {
    const boxes: MapCompany[] = []
    for (const company of companies.filter((c) => c.sector === sector)) {
      const marketCap = metricValue(company, DASHBOARD_YEAR, 'estimatedMarketCap')
      if (marketCap === null) {
        missing.push(company)
      } else {
        boxes.push({ company, marketCap, change: company.priceChange1y })
      }
    }
    if (boxes.length > 0) {
      sectors.push({ sector, companies: boxes })
    }
  }
  return { sectors, missing }
}

/** The largest companies by estimated market cap in DASHBOARD_YEAR (the same order as on the Rankings page). */
export function largestCompanies(companies: CompanySummary[], count = 3): RankedCompany[] {
  return rankCompanies(companies, DASHBOARD_YEAR, 'estimatedMarketCap', true).ranked.slice(0, count)
}

/** The companies with the highest 1-year price change; companies without a change are left out. */
export function bestPriceChanges(companies: CompanySummary[], count = 3): RankedCompany[] {
  const withChange: RankedCompany[] = []
  for (const company of companies) {
    if (company.priceChange1y !== null) {
      withChange.push({ company, value: company.priceChange1y })
    }
  }
  return withChange.sort((a, b) => b.value - a.value).slice(0, count)
}
