// HTML for the tooltip of the comparison chart. A plain function, so it can be tested without a chart.
import { format } from 'echarts'
import { formatPercent, formatPrice } from './format.ts'

export interface TooltipRow {
  name: string
  color: string
  /** Change since the start of the range as a fraction */
  change: number
  /** Real closing price that day */
  close: number
}

/**
 * A small table: one row per company with a short line in its colour, the change (bold) and the real price
 * (grey) in separate, right-aligned columns, so the numbers sit under each other.
 */
export function comparisonTooltipHtml(date: string, rows: TooltipRow[]): string {
  const body = rows
    .map(
      (row) =>
        '<tr>' +
        `<td><span class="tooltip-key" style="background: ${row.color}"></span>${format.encodeHTML(row.name)}</td>` +
        `<td class="tooltip-change">${formatPercent(row.change, true)}</td>` +
        `<td class="tooltip-price">${formatPrice(row.close)}</td>` +
        '</tr>',
    )
    .join('')
  return (
    `<div class="tooltip-date">${format.encodeHTML(date)}</div>` +
    '<table class="tooltip-table"><thead><tr><th></th><th>Change</th><th>Price</th></tr></thead>' +
    `<tbody>${body}</tbody></table>`
  )
}
