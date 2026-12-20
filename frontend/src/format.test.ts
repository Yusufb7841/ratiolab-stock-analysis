import { describe, expect, it } from 'vitest'
import { formatChange, formatDate, formatMoney, formatMoneyShort, formatShares, formatMoneyAxis, formatPercent, formatPercentAxis, formatPrice, formatRatio } from './format.ts'

// Apple FY2015, unrounded values as they come from the API
describe('format', () => {
  it('shows money in billions with one decimal', () => {
    expect(formatMoney(233_715_000_000)).toBe('$233.7B')
    expect(formatMoney(660_002_767_953)).toBe('$660.0B')
    expect(formatMoney(-10_048_000_000)).toBe('−$10.0B')
  })

  it('shows short money labels on chart axes', () => {
    expect(formatMoneyAxis(100_000_000_000)).toBe('$100B')
    expect(formatMoneyAxis(0)).toBe('$0')
    expect(formatMoneyAxis(-500_000_000)).toBe('−$0.5B')
  })

  it('shows short percent labels on chart axes, with a sign for changes', () => {
    expect(formatPercentAxis(0.2)).toBe('20%')
    expect(formatPercentAxis(0.1, true)).toBe('+10%')
    expect(formatPercentAxis(0, true)).toBe('0%')
    expect(formatPercentAxis(-0.05)).toBe('−5%')
    expect(formatPercentAxis(0.025, true)).toBe('+2.5%')
    expect(formatPercentAxis(3, true)).toBe('+300%')
  })

  it('shows dates as day, short month and year', () => {
    expect(formatDate('2016-06-30')).toBe('30 Jun 2016')
    expect(formatDate('2010-01-04')).toBe('4 Jan 2010')
    expect(formatDate('2015-12-30')).toBe('30 Dec 2015')
    expect(formatDate(null)).toBe('N/A')
  })

  it('shows fractions as percent with one decimal and rounds only once', () => {
    expect(formatPercent(0.22845773698735639)).toBe('22.8%')
    expect(formatPercent(0.44735453060198566)).toBe('44.7%')
    expect(formatPercent(-0.077)).toBe('−7.7%')
  })

  it('adds a plus sign to positive growth', () => {
    expect(formatPercent(0.27856341803659834, true)).toBe('+27.9%')
    expect(formatPercent(-0.077, true)).toBe('−7.7%')
  })

  it('shows ratios and prices with two decimals', () => {
    expect(formatRatio(1.1087706239920605)).toBe('1.11')
    expect(formatRatio(12.360991271551725)).toBe('12.36')
    expect(formatPrice(114.709999)).toBe('$114.71')
  })

  it('shows N/A for missing values', () => {
    expect(formatMoney(null)).toBe('N/A')
    expect(formatPercent(null)).toBe('N/A')
    expect(formatRatio(null)).toBe('N/A')
    expect(formatPrice(null)).toBe('N/A')
  })

  it('shows price changes with an arrow and a sign, exactly 0 without an arrow', () => {
    expect(formatChange(0.0792)).toBe('▲ +7.9%')
    expect(formatChange(-0.0871)).toBe('▼ −8.7%')
    expect(formatChange(0)).toBe('0.0%')
  })

  it('shows big totals in short form', () => {
    expect(formatMoneyShort(2_276_360_507_470)).toBe('$2.28T')
    expect(formatMoneyShort(660_002_767_953)).toBe('$660B')
  })

  it('shows a number of shares in billions', () => {
    expect(formatShares(5_753_663_793.1)).toBe('5.75B')
    expect(formatShares(null)).toBe('N/A')
  })
})
