import { describe, expect, it } from 'vitest'
import { picksParam, readMetric, readPicks, readYear, withList, withParam, yearParam } from './viewParams.ts'

const TICKERS = ['AAPL', 'MSFT', 'INTC', 'WMT']
const params = (text: string) => new URLSearchParams(text)

describe('view in the address', () => {
  it('reads a selectable year, otherwise the default', () => {
    expect(readYear(params('year=2014'))).toBe(2014)
    expect(readYear(params(''))).toBe(2015)
    expect(readYear(params('year=1999'))).toBe(2015)
    expect(readYear(params('year=abc'))).toBe(2015)
  })

  it('reads a known metric, otherwise the fallback', () => {
    expect(readMetric(params('metric=roe'), 'metric', 'netMargin')).toBe('roe')
    expect(readMetric(params('metric=nonsense'), 'metric', 'netMargin')).toBe('netMargin')
    expect(readMetric(params(''), 'x', 'revenueGrowth')).toBe('revenueGrowth')
  })

  it('reads the Compare companies: known, once, at most three', () => {
    expect(readPicks(params('c=AAPL&c=INTC&c=WMT'), TICKERS)).toEqual(['AAPL', 'INTC', 'WMT'])
    expect(readPicks(params('c=AAPL,INTC'), TICKERS)).toEqual(['AAPL', 'INTC', ''])
    expect(readPicks(params('c=INTC,XYZ,INTC,WMT,MSFT'), TICKERS)).toEqual(['INTC', 'WMT', 'MSFT'])
    expect(readPicks(params(''), TICKERS)).toEqual(['AAPL', 'MSFT', ''])
  })

  it('puts a single company first and fills the second column with a default company', () => {
    expect(readPicks(params('c=INTC'), TICKERS)).toEqual(['INTC', 'AAPL', ''])
    expect(readPicks(params('c=AAPL'), TICKERS)).toEqual(['AAPL', 'MSFT', ''])
  })

  it('writes only what differs from the default', () => {
    expect(picksParam(['AAPL', 'MSFT', ''])).toEqual([])
    expect(picksParam(['AAPL', 'MSFT', 'INTC'])).toEqual(['AAPL', 'MSFT', 'INTC'])
    expect(withList(params('year=2014&c=AAPL'), 'c', ['INTC', 'WMT']).toString()).toBe('year=2014&c=INTC&c=WMT')
    expect(yearParam(2015)).toBeNull()
    expect(yearParam(2013)).toBe('2013')
    expect(withParam(params('year=2014&metric=roe'), 'year', null).toString()).toBe('metric=roe')
    expect(withParam(params('metric=roe'), 'year', '2013').toString()).toBe('metric=roe&year=2013')
  })
})
