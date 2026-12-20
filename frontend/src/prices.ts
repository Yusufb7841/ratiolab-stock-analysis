// Time ranges and price change for the price charts. Plain functions, so they can be tested without React.
import type { PricePoint } from './types.ts'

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
