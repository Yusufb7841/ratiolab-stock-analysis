// Types that match the JSON returned by the backend (the DTO records).
// Money is in whole USD, ratios are fractions (0.2285 = 22.85 %), null means N/A, dates are ISO strings.

export interface FinancialYear {
  fiscalYear: number
  periodEnd: string
  // statement values
  revenue: number | null
  netIncome: number | null
  totalAssets: number | null
  totalLiabilities: number | null
  totalEquity: number | null
  operatingCashFlow: number | null
  // metrics
  freeCashFlow: number | null
  estimatedMarketCap: number | null
  netMargin: number | null
  roe: number | null
  currentRatio: number | null
  debtToEquity: number | null
  peRatio: number | null
  revenueGrowth: number | null
  // calculation inputs
  currentAssets: number | null
  currentLiabilities: number | null
  longTermDebt: number | null
  shortTermDebt: number | null
  capitalExpenditures: number | null
  eps: number | null
  estimatedShares: number | null
  valuationPrice: number | null
  valuationDate: string | null
}

/** GET /api/companies/{ticker} */
export interface Company {
  ticker: string
  name: string
  sector: string
  subIndustry: string | null
}

/** One entry of GET /api/companies: the company plus its 1-year price change and all its fiscal years */
export interface CompanySummary extends Company {
  /** Change of the split-adjusted close from 30 Dec 2015 to 30 Dec 2016 (0.079 = +7.9 %), null if a price is missing */
  priceChange1y: number | null
  financialYears: FinancialYear[]
}

/** One point of GET /api/companies/{ticker}/prices: the split-adjusted close on one trading day */
export interface PricePoint {
  date: string
  close: number
}
