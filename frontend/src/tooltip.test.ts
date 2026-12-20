import { describe, expect, it } from 'vitest'
import { comparisonTooltipHtml, priceTooltipHtml } from './tooltip.ts'

const rows = [
  { name: 'Apple Inc.', color: '#2952e3', change: 0.07920238538948943, close: 115.82 },
  { name: 'Microsoft Corp.', color: '#c4620a', change: 0.10353395658488979, close: 62.139999 },
]

describe('comparison tooltip', () => {
  it('shows the date and one row per company with change and real price in separate columns', () => {
    const html = comparisonTooltipHtml('2016-12-30', rows)
    expect(html).toContain('<div class="tooltip-date">30 Dec 2016</div>')
    expect(html).toContain('<th>Change</th><th>Price</th>')
    expect(html).toContain('Apple Inc.</td><td class="tooltip-change pos">▲ +7.9%</td><td class="tooltip-price">$115.82</td>')
    expect(html).toContain('Microsoft Corp.</td><td class="tooltip-change pos">▲ +10.4%</td><td class="tooltip-price">$62.14</td>')
  })

  it('marks a fall in red with ▼ and leaves exactly 0 % neutral', () => {
    // Apple on 2016-06-30 in the 1Y range: 107.32 -> 95.60
    const fell = comparisonTooltipHtml('2016-06-30', [{ ...rows[0], change: 95.599998 / 107.32 - 1, close: 95.599998 }])
    expect(fell).toContain('<td class="tooltip-change neg">▼ −10.9%</td>')
    // the first day of the range: every line is at exactly 0 %
    const start = comparisonTooltipHtml('2015-12-30', [{ ...rows[0], change: 0, close: 107.32 }])
    expect(start).toContain('<td class="tooltip-change">0.0%</td>')
  })

  it('escapes company names, because they come from the data', () => {
    const html = comparisonTooltipHtml('2016-12-30', [{ ...rows[0], name: '<b>X & Y</b>' }])
    expect(html).toContain('&lt;b&gt;X &amp; Y&lt;/b&gt;')
    expect(html).not.toContain('<b>X')
  })
})

describe('price tooltip (company page)', () => {
  it('shows the readable date, the price and the change since the start of the range', () => {
    // Apple on 2016-06-30 in the 1Y range: 107.32 -> 95.60
    const html = priceTooltipHtml('2016-06-30', 95.599998, 95.599998 / 107.32 - 1, '2015-12-30')
    expect(html).toContain('<div class="tooltip-date">30 Jun 2016</div>')
    expect(html).toContain('<td>Price</td><td class="tooltip-price">$95.60</td>')
    expect(html).toContain('<td>Since 30 Dec 2015</td><td class="tooltip-change neg">▼ −10.9%</td>')
  })
})
