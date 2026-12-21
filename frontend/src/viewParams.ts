// The view of a page in the address, e.g. /compare?c=AAPL&c=INTC&year=2014: a reload, the back button, a bookmark or a
// link from another page shows the same view. Plain functions, so they can be tested without React.
// Only values that differ from the default are written, so a page without choices keeps a clean address.
// Addresses can be typed by hand, so every value is checked; anything unknown falls back to the default.
import { DEFAULT_PICKS } from './compare.ts'
import { DEFAULT_FISCAL_YEAR, FISCAL_YEARS, METRICS, type MetricKey } from './metrics.ts'

/** The fiscal year from ?year=2014; the default year if it is missing or not selectable. */
export function readYear(params: URLSearchParams): number {
  const year = Number(params.get('year'))
  return FISCAL_YEARS.includes(year) ? year : DEFAULT_FISCAL_YEAR
}

/** A metric from e.g. ?metric=roe; the fallback if it is missing or unknown. */
export function readMetric(params: URLSearchParams, name: string, fallback: MetricKey): MetricKey {
  const value = params.get(name)
  return METRICS.find((metric) => metric.key === value)?.key ?? fallback
}

/**
 * The three Compare columns from ?c=AAPL&c=INTC (one c per company; a comma list c=AAPL,INTC is read too):
 * known tickers only, each once, at most three. With fewer than two,
 * the default companies fill the first two columns (so a link with one company, e.g. "Compare with…" on a company
 * page, puts that company first). The third column stays '' (empty) unless a third company is given.
 */
export function readPicks(params: URLSearchParams, knownTickers: string[]): string[] {
  const picks: string[] = []
  for (const ticker of params.getAll('c').flatMap((value) => value.split(','))) {
    if (knownTickers.includes(ticker) && !picks.includes(ticker) && picks.length < 3) {
      picks.push(ticker)
    }
  }
  for (const ticker of DEFAULT_PICKS) {
    if (picks.length >= 2) break
    if (ticker !== '' && !picks.includes(ticker)) picks.push(ticker)
  }
  return picks.length === 3 ? picks : [...picks, '']
}

/** The tickers to write as ?c=…&c=…; none (no parameter) when the columns are the default ones. */
export function picksParam(picks: string[]): string[] {
  const chosen = picks.filter((ticker) => ticker !== '')
  const defaults = DEFAULT_PICKS.filter((ticker) => ticker !== '')
  return chosen.join(',') === defaults.join(',') ? [] : chosen
}

/** A copy of the parameters with a list under one name (c=AAPL&c=INTC), or without it when the list is empty. */
export function withList(params: URLSearchParams, name: string, values: string[]): URLSearchParams {
  const next = new URLSearchParams(params)
  next.delete(name)
  for (const value of values) {
    next.append(name, value)
  }
  return next
}

/** A copy of the parameters with one value set, or removed when it is null (e.g. the default). */
export function withParam(params: URLSearchParams, name: string, value: string | null): URLSearchParams {
  const next = new URLSearchParams(params)
  if (value === null || value === '') {
    next.delete(name)
  } else {
    next.set(name, value)
  }
  return next
}

/** The ?year= value: null for the default year, so it is not written. */
export function yearParam(year: number): string | null {
  return year === DEFAULT_FISCAL_YEAR ? null : String(year)
}
