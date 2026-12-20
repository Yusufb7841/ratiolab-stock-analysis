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
  grossMargin: number | null
  roe: number | null
  currentRatio: number | null
  debtToEquity: number | null
  peRatio: number | null
  revenueGrowth: number | null
  // calculation inputs
  grossProfit: number | null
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

/** One entry of GET /api/companies: the company plus its price change per year and all its fiscal years */
export interface CompanySummary extends Company {
  /**
   * Price change per calendar year, e.g. { 2015: 0.194 } = +19.4 % during 2015 (last close of 2014 → last close of
   * 2015, split-adjusted). A year without a value is missing (JSON object keys are text, e.g. "2015").
   */
  priceChanges: Partial<Record<number, number>>
  /**
   * The split-adjusted close on the last trading day of each week, per calendar year, e.g. { 2015: [109.33, …, 105.26] }.
   * The last value of a year is its last trading day. Used for the sparklines.
   */
  weeklyCloses: Partial<Record<number, number[]>>
  financialYears: FinancialYear[]
}

/** One point of GET /api/companies/{ticker}/prices: the split-adjusted close on one trading day */
export interface PricePoint {
  date: string
  close: number
}
