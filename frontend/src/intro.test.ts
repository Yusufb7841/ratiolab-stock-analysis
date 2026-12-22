import { describe, expect, it } from 'vitest'
import { introExample } from './intro.ts'
import { company, year } from './testData.ts'

const apple = company('AAPL', 'Apple Inc.', 'Information Technology', [
  year(2015, { estimatedMarketCap: 660e9, netIncome: 53.4e9, revenue: 233.7e9 }),
])
const walmart = company('WMT', 'Wal-Mart Stores', 'Consumer Staples', [year(2015, { estimatedMarketCap: 274e9 })])

describe('intro example', () => {
  it('uses the largest company of the year with that year', () => {
    const example = introExample([walmart, apple], 2015)
    expect(example?.company.ticker).toBe('AAPL')
    expect(example?.year.fiscalYear).toBe(2015)
    expect(example?.year.netIncome).toBe(53.4e9)
  })

  it('is null when no company has a market cap in that year', () => {
    expect(introExample([walmart, apple], 2013)).toBeNull()
  })
})
