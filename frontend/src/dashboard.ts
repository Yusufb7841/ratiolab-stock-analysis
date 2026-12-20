// The Dashboard: stat tiles, the market map (treemap) and the two top-3 lists for one year.
// Plain functions, so they can be tested without React.
import { sectorsOf } from './companyList.ts'
import { metricValue } from './metrics.ts'
import { rankCompanies, type RankedCompany } from './rankings.ts'
import type { CompanySummary } from './types.ts'

/**
 * Price changes of 10 % or more (up or down) get the dark shade, smaller ones the light shade.
 * 10 %, because changes over a whole year are large: with 5 %, every box of 2013 would be dark green.
 */
export const STRONG_CHANGE = 0.1

export type ChangeShade = 'neg-strong' | 'neg-light' | 'pos-light' | 'pos-strong'

/** The CSS colour of each shade */
export const SHADE_COLORS: Record<ChangeShade, string> = {
  'neg-strong': '--neg',
  'neg-light': '--neg-light',
  'pos-light': '--pos-light',
  'pos-strong': '--pos',
}

/** The shade of a box: dark for a change of 10 % or more, light for a smaller one; exactly 0 counts as a rise. */
export function changeShade(change: number): ChangeShade {
  if (change >= STRONG_CHANGE) return 'pos-strong'
  if (change >= 0) return 'pos-light'
  if (change > -STRONG_CHANGE) return 'neg-light'
  return 'neg-strong'
}

/** The price change of a company during one calendar year, null if there is none. */
export function priceChangeIn(company: CompanySummary, year: number): number | null {
  return company.priceChanges[year] ?? null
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
  /** Companies without a market cap in that fiscal year: their box size is unknown, so they are named below the map */
  missing: CompanySummary[]
}

/**
 * The boxes of the market map for one year, grouped by sector (sectors without any box are left out):
 * the size is the market cap of fiscal year `year`, the colour the price change during calendar year `year`.
 */
export function marketMap(companies: CompanySummary[], year: number): MarketMap {
  const sectors: MapSector[] = []
  const missing: CompanySummary[] = []
  for (const sector of sectorsOf(companies)) {
    const boxes: MapCompany[] = []
    for (const company of companies.filter((c) => c.sector === sector)) {
      const marketCap = metricValue(company, year, 'estimatedMarketCap')
      if (marketCap === null) {
        missing.push(company)
      } else {
        boxes.push({ company, marketCap, change: priceChangeIn(company, year) })
      }
    }
    if (boxes.length > 0) {
      sectors.push({ sector, companies: boxes })
    }
  }
  return { sectors, missing }
}

/** The largest companies by estimated market cap in that fiscal year (the same order as on the Rankings page). */
export function largestCompanies(companies: CompanySummary[], year: number, count = 3): RankedCompany[] {
  return rankCompanies(companies, year, 'estimatedMarketCap', true).ranked.slice(0, count)
}

/** The companies with the highest price change during that year; companies without a change are left out. */
export function bestPriceChanges(companies: CompanySummary[], year: number, count = 3): RankedCompany[] {
  const withChange: RankedCompany[] = []
  for (const company of companies) {
    const change = priceChangeIn(company, year)
    if (change !== null) {
      withChange.push({ company, value: change })
    }
  }
  return withChange.sort((a, b) => b.value - a.value).slice(0, count)
}

export interface DashboardStats {
  /** Sum of the market caps of all boxes */
  totalMarketCap: number
  /** Number of companies whose price rose during the year, and the number with a price change at all */
  rose: number
  withChange: number
  /** The sector with the largest share of the total market cap */
  largestSector: { sector: string; share: number } | null
}

/** The three numbers of the stat tiles, calculated from the same boxes as the map. */
export function dashboardStats(map: MarketMap): DashboardStats {
  let totalMarketCap = 0
  let rose = 0
  let withChange = 0
  let largestSector: { sector: string; marketCap: number } | null = null
  for (const sector of map.sectors) {
    let sectorMarketCap = 0
    for (const box of sector.companies) {
      sectorMarketCap += box.marketCap
      if (box.change !== null) {
        withChange++
        if (box.change > 0) rose++
      }
    }
    totalMarketCap += sectorMarketCap
    if (largestSector === null || sectorMarketCap > largestSector.marketCap) {
      largestSector = { sector: sector.sector, marketCap: sectorMarketCap }
    }
  }
  return {
    totalMarketCap,
    rose,
    withChange,
    largestSector: largestSector && { sector: largestSector.sector, share: largestSector.marketCap / totalMarketCap },
  }
}
