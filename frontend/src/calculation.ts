// How a metric value was calculated: the formula, the input values from the CSV row and the result.
// Plain functions, so they can be tested without React. Nothing is calculated again here: the inputs and the
// result come from the API exactly as the backend stored them, the frontend only shows them side by side.
import { formatMoney, formatPrice, formatShares } from './format.ts'
import { formatMetric, getMetric, type MetricKey } from './metrics.ts'
import type { FinancialYear } from './types.ts'

export interface CalculationInput {
  /** The column name in fundamentals.csv, or "Valuation price" */
  label: string
  /** The value, formatted like everywhere else in the app ("N/A" when it is empty) */
  text: string
}

export interface Calculation {
  /** The formula with the CSV column names, from metrics.ts */
  formula: string
  inputs: CalculationInput[]
  /** The result as shown in the tables, e.g. "22.8%", or "N/A" */
  result: string
  /** Why the result is N/A; null when there is a value */
  reason: string | null
  /** For market cap and P/E: the day of the valuation price (unadjusted close from prices.csv), otherwise null */
  valuationDate: string | null
}

/** One input for the N/A check: its label, its value and whether it is divided by (the denominator). */
interface CheckedInput {
  label: string
  value: number | null
  denominator?: boolean
}

/**
 * The reason for an N/A result, following the rules of the backend (MetricCalculator):
 * an input is empty, or a denominator is zero or negative.
 */
function reasonFor(inputs: CheckedInput[]): string {
  for (const input of inputs) {
    if (input.value === null) {
      return input.label === 'Valuation price'
        ? 'There is no closing price in the 7 days up to the period end.'
        : `${input.label} is empty in the source data.`
    }
    if (input.denominator && input.value <= 0) {
      return `${input.label} is zero or negative, so the result would have no meaning.`
    }
  }
  return 'Not available in the source data.'
}

const money = (label: string, value: number | null): CalculationInput => ({ label, text: formatMoney(value) })

/**
 * The calculation of one metric in one fiscal year.
 * `previous` is the company's fiscal year before (for revenue growth), null in its first year.
 */
export function calculation(key: MetricKey, year: FinancialYear, previous: FinancialYear | null): Calculation {
  const metric = getMetric(key)
  const value = year[key]
  let inputs: CalculationInput[] = []
  let checked: CheckedInput[] = []
  let reason: string | null = null

  switch (key) {
    case 'revenue':
      inputs = [money('Total Revenue', year.revenue)]
      checked = [{ label: 'Total Revenue', value: year.revenue }]
      break
    case 'netIncome':
      inputs = [money('Net Income', year.netIncome)]
      checked = [{ label: 'Net Income', value: year.netIncome }]
      break
    case 'estimatedMarketCap':
      inputs = [
        { label: 'Estimated Shares Outstanding', text: formatShares(year.estimatedShares) },
        { label: 'Valuation price', text: formatPrice(year.valuationPrice) },
      ]
      checked = [
        { label: 'Estimated Shares Outstanding', value: year.estimatedShares, denominator: true },
        { label: 'Valuation price', value: year.valuationPrice },
      ]
      break
    case 'freeCashFlow':
      inputs = [
        money('Net Cash Flow-Operating', year.operatingCashFlow),
        money('Capital Expenditures', year.capitalExpenditures),
      ]
      checked = [
        { label: 'Net Cash Flow-Operating', value: year.operatingCashFlow },
        { label: 'Capital Expenditures', value: year.capitalExpenditures },
      ]
      break
    case 'netMargin':
      inputs = [money('Net Income', year.netIncome), money('Total Revenue', year.revenue)]
      checked = [
        { label: 'Net Income', value: year.netIncome },
        { label: 'Total Revenue', value: year.revenue, denominator: true },
      ]
      break
    case 'grossMargin':
      inputs = [money('Gross Profit', year.grossProfit), money('Total Revenue', year.revenue)]
      checked = [
        { label: 'Gross Profit', value: year.grossProfit },
        { label: 'Total Revenue', value: year.revenue, denominator: true },
      ]
      break
    case 'roe':
      inputs = [money('Net Income', year.netIncome), money('Total Equity', year.totalEquity)]
      checked = [
        { label: 'Net Income', value: year.netIncome },
        { label: 'Total Equity', value: year.totalEquity, denominator: true },
      ]
      break
    case 'revenueGrowth':
      if (previous === null) {
        inputs = [money(`Total Revenue FY${year.fiscalYear}`, year.revenue)]
        reason = "This is the company's first fiscal year in the data, so there is no previous year to compare with."
      } else {
        inputs = [
          money(`Total Revenue FY${year.fiscalYear}`, year.revenue),
          money(`Total Revenue FY${previous.fiscalYear}`, previous.revenue),
        ]
        checked = [
          { label: `Total Revenue FY${year.fiscalYear}`, value: year.revenue },
          { label: `Total Revenue FY${previous.fiscalYear}`, value: previous.revenue, denominator: true },
        ]
      }
      break
    case 'currentRatio':
      inputs = [money('Total Current Assets', year.currentAssets), money('Total Current Liabilities', year.currentLiabilities)]
      checked = [
        { label: 'Total Current Assets', value: year.currentAssets },
        { label: 'Total Current Liabilities', value: year.currentLiabilities, denominator: true },
      ]
      break
    case 'debtToEquity':
      inputs = [
        money('Long-Term Debt', year.longTermDebt),
        money('Short-Term Debt / Current Portion of Long-Term Debt', year.shortTermDebt),
        money('Total Equity', year.totalEquity),
      ]
      checked = [
        { label: 'Long-Term Debt', value: year.longTermDebt },
        { label: 'Short-Term Debt / Current Portion of Long-Term Debt', value: year.shortTermDebt },
        { label: 'Total Equity', value: year.totalEquity, denominator: true },
      ]
      break
    case 'peRatio':
      inputs = [
        { label: 'Valuation price', text: formatPrice(year.valuationPrice) },
        { label: 'Earnings Per Share', text: formatPrice(year.eps) },
      ]
      checked = [
        { label: 'Valuation price', value: year.valuationPrice },
        { label: 'Earnings Per Share', value: year.eps, denominator: true },
      ]
      break
  }

  if (value === null && reason === null) {
    reason = reasonFor(checked)
  }
  const usesValuationPrice = key === 'estimatedMarketCap' || key === 'peRatio'
  return {
    formula: metric.formula,
    inputs,
    result: formatMetric(metric.kind, value),
    reason: value === null ? reason : null,
    valuationDate: usesValuationPrice ? year.valuationDate : null,
  }
}

/** The fiscal year before `year` in a company's list (sorted by year), null for its first year. */
export function previousYear(financialYears: FinancialYear[], year: FinancialYear): FinancialYear | null {
  const index = financialYears.indexOf(year)
  return index > 0 ? financialYears[index - 1] : null
}
