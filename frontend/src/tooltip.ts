// HTML for the tooltips of the price charts. Plain functions, so they can be tested without a chart.
// Compact on purpose: no column headers or labels, because the values speak for themselves
// ($ = price, ▲/▼ % = change since the first day of the range shown in the chart header).
import { format } from 'echarts'
import { formatChange, formatDate, formatMoney, formatPrice } from './format.ts'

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
  const colour = change > 0 ? ' pos' : change < 0 ? ' neg' : ''
  return `<td class="tooltip-change${colour}">${formatChange(change)}</td>`
}

/** First cell of a row: a short line in the company's colour and its label (escaped, it comes from the data). */
function labelCell(label: string, color: string): string {
  return `<td><span class="tooltip-key" style="background: ${color}"></span>${format.encodeHTML(label)}</td>`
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
        labelCell(row.label, row.color) +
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

export interface HistoryRow {
  label: string
  color: string
  /** The value already formatted for the metric, e.g. "44.7%" or "N/A" */
  text: string
  missing: boolean
}

/** Metric history chart: the fiscal year, then one row per company with its value (N/A in grey). */
export function historyTooltipHtml(title: string, rows: HistoryRow[]): string {
  const body = rows
    .map(
      (row) =>
        '<tr>' +
        labelCell(row.label, row.color) +
        `<td class="${row.missing ? 'tooltip-na' : 'tooltip-value'}">${format.encodeHTML(row.text)}</td>` +
        '</tr>',
    )
    .join('')
  return `<div class="tooltip-date">${format.encodeHTML(title)}</div><table class="tooltip-table"><tbody>${body}</tbody></table>`
}

/** Chart Explorer: the company's name, then one row per axis with the metric name and the value. */
export function explorerTooltipHtml(name: string, rows: { label: string; text: string }[]): string {
  const body = rows
    .map((row) => `<tr><td>${format.encodeHTML(row.label)}</td><td class="tooltip-value">${format.encodeHTML(row.text)}</td></tr>`)
    .join('')
  return `<div class="tooltip-date">${format.encodeHTML(name)}</div><table class="tooltip-table"><tbody>${body}</tbody></table>`
}

/** Dashboard market map: the company's name, its market cap and its price change in that year (N/A in grey). */
export function marketMapTooltipHtml(name: string, year: number, marketCap: number, change: number | null): string {
  const changeHtml = change === null ? '<td class="tooltip-na">N/A</td>' : changeCell(change)
  return (
    `<div class="tooltip-date">${format.encodeHTML(name)}</div><table class="tooltip-table"><tbody>` +
    `<tr><td>Market cap FY${year}</td><td class="tooltip-value">${formatMoney(marketCap)}</td></tr>` +
    `<tr><td>Price change ${year}</td>${changeHtml}</tr>` +
    '</tbody></table>'
  )
}
