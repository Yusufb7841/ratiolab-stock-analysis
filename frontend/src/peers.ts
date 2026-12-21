// The companies of the same sector, for the peers card on a company page. A plain function, so it can be tested.
import { metricValue } from './metrics.ts'
import type { CompanySummary } from './types.ts'

/**
 * All companies of the company's sector, the company itself included, the largest market cap in `fiscalYear` first
 * (companies without one at the end). With only the company itself, the sector has no peers in the data.
 */
export function sectorPeers(companies: CompanySummary[], ticker: string, sector: string, fiscalYear: number): CompanySummary[] {
  const marketCap = (company: CompanySummary) => metricValue(company, fiscalYear, 'estimatedMarketCap')
  return companies
    .filter((company) => company.sector === sector || company.ticker === ticker)
    .sort((a, b) => (marketCap(b) ?? -Infinity) - (marketCap(a) ?? -Infinity))
}

/** Up to three tickers for "Compare these": the company first, then its largest peers. */
export function peersToCompare(peers: CompanySummary[], ticker: string): string[] {
  return [ticker, ...peers.map((company) => company.ticker).filter((t) => t !== ticker)].slice(0, 3)
}
