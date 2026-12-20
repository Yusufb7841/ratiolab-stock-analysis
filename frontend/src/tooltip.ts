// HTML for the tooltips of the price charts. Plain functions, so they can be tested without a chart.
import { format } from 'echarts'
import { formatDate, formatPercent, formatPrice } from './format.ts'

export interface TooltipRow {
  name: string
  color: string
  /** Change since the start of the range as a fraction */
  change: number
  /** Real closing price that day */
  close: number
}

/** The change: green with ▲ when it rose, red with ▼ when it fell (never colour alone), neutral at exactly 0. */
function changeCell(change: number): string {
  if (change > 0) {
    return `<td class="tooltip-change pos">▲ ${formatPercent(change, true)}</td>`
  }
  if (change < 0) {
    return `<td class="tooltip-change neg">▼ ${formatPercent(change, true)}</td>`
  }
  return '<td class="tooltip-change">0.0%</td>'
}

/**
 * A small table: one row per company with a short line in its colour, the change (bold, green or red) and the
 * real price (grey) in separate, right-aligned columns, so the numbers sit under each other.
 */
export function comparisonTooltipHtml(date: string, rows: TooltipRow[]): string {
  const body = rows
    .map(
      (row) =>
        '<tr>' +
        `<td><span class="tooltip-key" style="background: ${row.color}"></span>${format.encodeHTML(row.name)}</td>` +
        changeCell(row.change) +
        `<td class="tooltip-price">${formatPrice(row.close)}</td>` +
        '</tr>',
    )
    .join('')
  return (
    `<div class="tooltip-date">${formatDate(date)}</div>` +
    '<table class="tooltip-table"><thead><tr><th></th><th>Change</th><th>Price</th></tr></thead>' +
    `<tbody>${body}</tbody></table>`
  )
}

/** Tooltip of the company page's price chart: the price that day and the change since the first day of the range. */
export function priceTooltipHtml(date: string, close: number, change: number, startDate: string): string {
  return (
    `<div class="tooltip-date">${formatDate(date)}</div>` +
    '<table class="tooltip-table"><tbody>' +
    `<tr><td>Price</td><td class="tooltip-price">${formatPrice(close)}</td></tr>` +
    `<tr><td>Since ${formatDate(startDate)}</td>${changeCell(change)}</tr>` +
    '</tbody></table>'
  )
}
