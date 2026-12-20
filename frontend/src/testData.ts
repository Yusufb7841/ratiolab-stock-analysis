// Helpers that build small test companies. Only the tests import this file.
import type { CompanySummary, FinancialYear } from './types.ts'

// A fiscal year with every value empty; the tests fill in only what they need.
const emptyYear: FinancialYear = {
  fiscalYear: 0, periodEnd: '', revenue: null, netIncome: null, totalAssets: null, totalLiabilities: null,
  totalEquity: null, operatingCashFlow: null, freeCashFlow: null, estimatedMarketCap: null, netMargin: null, grossMargin: null, roe: null,
  currentRatio: null, debtToEquity: null, peRatio: null, revenueGrowth: null, grossProfit: null, currentAssets: null, currentLiabilities: null,
  longTermDebt: null, shortTermDebt: null, capitalExpenditures: null, eps: null, estimatedShares: null,
  valuationPrice: null, valuationDate: null,
}

export function year(fiscalYear: number, values: Partial<FinancialYear>): FinancialYear {
  return { ...emptyYear, fiscalYear, ...values }
}

export function company(
  ticker: string,
  name: string,
  sector: string,
  financialYears: FinancialYear[] = [],
  priceChanges: Partial<Record<number, number>> = {},
  weeklyCloses: Partial<Record<number, number[]>> = {},
): CompanySummary {
  return { ticker, name, sector, subIndustry: null, priceChanges, weeklyCloses, financialYears }
}
