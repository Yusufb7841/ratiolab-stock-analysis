// Time ranges and price changes for the price charts and sparklines. Plain functions, so they can be tested without React.
import type { CompanySummary, PricePoint } from './types.ts'

/** The price change of a company during one calendar year (sent by the backend), null if there is none. */
export function priceChangeIn(company: CompanySummary, year: number): number | null {
  return company.priceChanges[year] ?? null
}

/**
 * The weekly closes for the sparkline of one calendar year, starting with the last close of the year before: the line
 * then starts exactly where the price change is measured from, so its direction always matches the ▲/▼ next to it.
 * Null if either year is missing.
 */
export function yearPrices(company: CompanySummary, year: number): number[] | null {
  const yearBefore = company.weeklyCloses[year - 1]
  const thisYear = company.weeklyCloses[year]
  if (!yearBefore || !thisYear || yearBefore.length === 0 || thisYear.length === 0) {
    return null
  }
  return [yearBefore[yearBefore.length - 1], ...thisYear]
}

export type PriceRange = '1M' | '6M' | '1Y' | '5Y' | 'Max'

/** The buttons above the chart, in this order. */
export const PRICE_RANGES: PriceRange[] = ['1M', '6M', '1Y', '5Y', 'Max']

export const DEFAULT_PRICE_RANGE: PriceRange = '1Y'

/**
 * First day of each range, counted back from 2016-12-30, the last trading day in the dataset.
 * All four start dates are trading days. null means all prices (2010-01-04 onwards).
 */
const RANGE_START: Record<PriceRange, string | null> = {
  '1M': '2016-11-30',
  '6M': '2016-06-30',
  '1Y': '2015-12-30',
  '5Y': '2011-12-30',
  Max: null,
}

/** The prices from the first day of the range onwards. Dates are ISO strings, so they compare as text. */
export function pricesInRange(prices: PricePoint[], range: PriceRange): PricePoint[] {
  const start = RANGE_START[range]
  return start === null ? prices : prices.filter((point) => point.date >= start)
}

/**
 * Change from the first to the last price as a fraction (0.0792 = +7.92 %).
 * Positive or zero means the price rose (green), negative means it fell (red).
 * null if there are fewer than two prices.
 */
export function priceChange(prices: PricePoint[]): number | null {
  if (prices.length < 2) {
    return null
  }
  return prices[prices.length - 1].close / prices[0].close - 1
}

/** One point of a comparison line: the change since the first day of the range, and the real price that day. */
export interface ChangePoint {
  date: string
  /** Change since the first day as a fraction: 0.0792 = +7.92 % */
  change: number
  /** The real (split-adjusted) closing price that day, for the tooltip */
  close: number
}

/**
 * Every price as the change since the first day of the list, so all lines start at 0 %.
 * Companies with very different share prices can then be compared in one chart.
 */
export function changeSinceStart(prices: PricePoint[]): ChangePoint[] {
  if (prices.length === 0) {
    return []
  }
  const first = prices[0].close
  return prices.map((point) => ({ date: point.date, change: point.close / first - 1, close: point.close }))
}

/**
 * The rows of a price table: every day for a short range (up to 31 trading days, e.g. 1M), otherwise the first day
 * (the start of "change since start") and the last trading day of each month, so a year is about 13 rows instead of
 * about 250. Works for any list sorted by date.
 */
export function pricesForTable<T extends { date: string }>(points: T[]): T[] {
  if (points.length <= 31) {
    return points
  }
  // keep the first point, and a point when the next one is in another month (or it is the last one)
  return points.filter(
    (point, index) =>
      index === 0 || index === points.length - 1 || points[index + 1].date.slice(0, 7) !== point.date.slice(0, 7),
  )
}

