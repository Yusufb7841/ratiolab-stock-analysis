// HTML for the tooltips of the price charts. Plain functions, so they can be tested without a chart.
// Compact on purpose: no column headers or labels, because the values speak for themselves
// ($ = price, ▲/▼ % = change since the first day of the range shown in the chart header).
import { format } from 'echarts'
import { formatDate, formatPercent, formatPrice } from './format.ts'

export interface TooltipRow {
  /** Short label of the line, e.g. the ticker "AAPL" */
  label: string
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

function priceCell(close: number): string {
  return `<td class="tooltip-price">${formatPrice(close)}</td>`
}

/** Comparison chart: the date, then one row per company: a short line in its colour, ticker, change, price. */
export function comparisonTooltipHtml(date: string, rows: TooltipRow[]): string {
  const body = rows
    .map(
      (row) =>
        '<tr>' +
        `<td><span class="tooltip-key" style="background: ${row.color}"></span>${format.encodeHTML(row.label)}</td>` +
        changeCell(row.change) +
        priceCell(row.close) +
        '</tr>',
    )
    .join('')
  return `<div class="tooltip-date">${formatDate(date)}</div><table class="tooltip-table"><tbody>${body}</tbody></table>`
}

/** Company page price chart: the date, then the price and the change since the first day of the range. */
export function priceTooltipHtml(date: string, close: number, change: number): string {
  return (
    `<div class="tooltip-date">${formatDate(date)}</div>` +
    `<table class="tooltip-table"><tbody><tr>${priceCell(close)}${changeCell(change)}</tr></tbody></table>`
  )
}
