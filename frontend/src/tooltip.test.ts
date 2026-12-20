import { describe, expect, it } from 'vitest'
import { comparisonTooltipHtml, explorerTooltipHtml, historyTooltipHtml, marketMapTooltipHtml, priceTooltipHtml } from './tooltip.ts'

const rows = [
  { label: 'AAPL', color: '#2952e3', change: 0.07920238538948943, close: 115.82 },
  { label: 'MSFT', color: '#c4620a', change: 0.10353395658488979, close: 62.139999 },
]

describe('comparison tooltip', () => {
  it('shows the date and one compact row per company: ticker, change, price', () => {
    const html = comparisonTooltipHtml('2016-12-30', rows)
    expect(html).toContain('<div class="tooltip-date">30 Dec 2016</div>')
    expect(html).toContain('AAPL</td><td class="tooltip-change pos">▲ +7.9%</td><td class="tooltip-price">$115.82</td>')
    expect(html).toContain('MSFT</td><td class="tooltip-change pos">▲ +10.4%</td><td class="tooltip-price">$62.14</td>')
    expect(html).not.toContain('<th>')
  })

  it('marks a fall in red with ▼ and leaves exactly 0 % neutral', () => {
    // Apple on 2016-06-30 in the 1Y range: 107.32 -> 95.60
    const fell = comparisonTooltipHtml('2016-06-30', [{ ...rows[0], change: 95.599998 / 107.32 - 1, close: 95.599998 }])
    expect(fell).toContain('<td class="tooltip-change neg">▼ −10.9%</td>')
    // the first day of the range: every line is at exactly 0 %
    const start = comparisonTooltipHtml('2015-12-30', [{ ...rows[0], change: 0, close: 107.32 }])
    expect(start).toContain('<td class="tooltip-change">0.0%</td>')
  })

  it('escapes the labels, because they come from the data', () => {
    const html = comparisonTooltipHtml('2016-12-30', [{ ...rows[0], label: '<b>X & Y</b>' }])
    expect(html).toContain('&lt;b&gt;X &amp; Y&lt;/b&gt;')
    expect(html).not.toContain('<b>X')
  })
})

describe('price tooltip (company page)', () => {
  it('shows the date, then the price and the change since the start of the range', () => {
    const html = priceTooltipHtml('2016-06-30', 95.599998, 95.599998 / 107.32 - 1)
    expect(html).toContain('<div class="tooltip-date">30 Jun 2016</div>')
    expect(html).toContain('<tr><td class="tooltip-price">$95.60</td><td class="tooltip-change neg">▼ −10.9%</td></tr>')
  })
})

describe('history tooltip (metric history)', () => {
  it('shows the fiscal year and one row per company; a missing value as N/A in grey', () => {
    const html = historyTooltipHtml('FY2016', [
      { label: 'AAPL', color: '#2952e3', text: '35.6%', missing: false },
      { label: 'PFE', color: '#c4620a', text: 'N/A', missing: true },
    ])
    expect(html).toContain('<div class="tooltip-date">FY2016</div>')
    expect(html).toContain('AAPL</td><td class="tooltip-value">35.6%</td>')
    expect(html).toContain('PFE</td><td class="tooltip-na">N/A</td>')
  })
})

describe('explorer tooltip', () => {
  it('shows the company name and the value for each axis', () => {
    const html = explorerTooltipHtml('Apple Inc.', [
      { label: 'Revenue growth', text: '+27.9%' },
      { label: 'Net margin', text: '22.8%' },
    ])
    expect(html).toContain('<div class="tooltip-date">Apple Inc.</div>')
    expect(html).toContain('<td>Revenue growth</td><td class="tooltip-value">+27.9%</td>')
    expect(html).toContain('<td>Net margin</td><td class="tooltip-value">22.8%</td>')
  })
})

describe('market map tooltip', () => {
  it('shows the company name, the market cap and the price change with an arrow', () => {
    const html = marketMapTooltipHtml('Apple Inc.', 2015, 660_002_767_953, -0.0457)
    expect(html).toContain('<div class="tooltip-date">Apple Inc.</div>')
    expect(html).toContain('<td>Market cap FY2015</td><td class="tooltip-value">$660.0B</td>')
    expect(html).toContain('<td>Price change 2015</td><td class="tooltip-change neg">▼ −4.6%</td>')
  })

  it('shows N/A in grey when the price change is missing', () => {
    expect(marketMapTooltipHtml('Test Inc.', 2015, 1e9, null)).toContain('<td class="tooltip-na">N/A</td>')
  })
})
