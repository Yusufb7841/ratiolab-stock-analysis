// Formatting for the screen. Values arrive unrounded from the API; rounding happens only here.

export const NOT_AVAILABLE = 'N/A'

const MINUS = '−' // typographic minus sign

/** Whole USD to billions with one decimal: 233715000000 → "$233.7B". */
export function formatMoney(value: number | null): string {
  if (value === null) {
    return NOT_AVAILABLE
  }
  const billions = (Math.abs(value) / 1e9).toFixed(1)
  return (value < 0 ? MINUS : '') + '$' + billions + 'B'
}

/** Short money label for a chart axis: 100000000000 → "$100B", 0 → "$0", -500000000 → "−$0.5B". */
export function formatMoneyAxis(value: number): string {
  if (value === 0) {
    return '$0'
  }
  return (value < 0 ? MINUS : '') + '$' + Math.abs(value) / 1e9 + 'B'
}

/** Short percent label for a chart axis: 0.2 → "20%", -0.05 → "−5%". With a sign for changes: 0.1 → "+10%". */
export function formatPercentAxis(value: number, withSign = false): string {
  const percent = Math.round(Math.abs(value) * 1000) / 10
  if (percent === 0) {
    return '0%'
  }
  if (value < 0) {
    return MINUS + percent + '%'
  }
  return (withSign ? '+' : '') + percent + '%'
}

/** Fraction to percent with one decimal: 0.228457 → "22.8%". With a sign for growth: "+27.9%". */
export function formatPercent(value: number | null, withSign = false): string {
  if (value === null) {
    return NOT_AVAILABLE
  }
  const percent = (Math.abs(value) * 100).toFixed(1) + '%'
  if (value < 0) {
    return MINUS + percent
  }
  return withSign ? '+' + percent : percent
}

/** Short money for big totals: 2276360507470 → "$2.28T", 660002767953 → "$660B" (built-in compact format). */
export function formatMoneyShort(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value)
}

/**
 * A price change with an arrow, so it never depends on colour alone: 0.079 → "▲ +7.9%", -0.087 → "▼ −8.7%".
 * Exactly 0 has no arrow: "0.0%".
 */
export function formatChange(change: number): string {
  if (change > 0) {
    return '▲ ' + formatPercent(change, true)
  }
  if (change < 0) {
    return '▼ ' + formatPercent(change, true)
  }
  return formatPercent(0)
}

/** Ratio with two decimals: 1.108770 → "1.11". */
export function formatRatio(value: number | null): string {
  if (value === null) {
    return NOT_AVAILABLE
  }
  return (value < 0 ? MINUS : '') + Math.abs(value).toFixed(2)
}

/** A number of shares in billions with two decimals: 5753663793.1 → "5.75B". */
export function formatShares(value: number | null): string {
  if (value === null) {
    return NOT_AVAILABLE
  }
  return (value / 1e9).toFixed(2) + 'B'
}

/** Share price in USD with two decimals: 114.709999 → "$114.71". */
export function formatPrice(value: number | null): string {
  if (value === null) {
    return NOT_AVAILABLE
  }
  return '$' + value.toFixed(2)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** ISO date to a readable date: "2016-06-30" → "30 Jun 2016". Only splits the text, so time zones play no role. */
export function formatDate(isoDate: string | null): string {
  if (isoDate === null) {
    return NOT_AVAILABLE
  }
  const [year, month, day] = isoDate.split('-')
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`
}
