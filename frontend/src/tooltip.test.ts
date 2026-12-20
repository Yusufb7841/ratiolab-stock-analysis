import { describe, expect, it } from 'vitest'
import { comparisonTooltipHtml } from './tooltip.ts'

const rows = [
  { name: 'Apple Inc.', color: '#2952e3', change: 0.07920238538948943, close: 115.82 },
  { name: 'Microsoft Corp.', color: '#c4620a', change: 0.10353395658488979, close: 62.139999 },
]

describe('comparison tooltip', () => {
  it('shows the date and one row per company with change and real price in separate columns', () => {
    const html = comparisonTooltipHtml('2016-12-30', rows)
    expect(html).toContain('<div class="tooltip-date">2016-12-30</div>')
    expect(html).toContain('<th>Change</th><th>Price</th>')
    expect(html).toContain('Apple Inc.</td><td class="tooltip-change">+7.9%</td><td class="tooltip-price">$115.82</td>')
    expect(html).toContain('Microsoft Corp.</td><td class="tooltip-change">+10.4%</td><td class="tooltip-price">$62.14</td>')
  })

  it('escapes company names, because they come from the data', () => {
    const html = comparisonTooltipHtml('2016-12-30', [{ ...rows[0], name: '<b>X & Y</b>' }])
    expect(html).toContain('&lt;b&gt;X &amp; Y&lt;/b&gt;')
    expect(html).not.toContain('<b>X')
  })
})
