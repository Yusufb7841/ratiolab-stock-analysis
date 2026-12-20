import { describe, expect, it } from 'vitest'
import { parseWatchlist, toggleTicker } from './watchlist.ts'

describe('watchlist', () => {
  it('reads the saved list', () => {
    expect(parseWatchlist('["AAPL","MSFT"]')).toEqual(['AAPL', 'MSFT'])
  })

  it('starts empty when nothing is saved or the saved text is broken', () => {
    expect(parseWatchlist(null)).toEqual([])
    expect(parseWatchlist('not json')).toEqual([])
    expect(parseWatchlist('{"AAPL":true}')).toEqual([])
  })

  it('drops entries that are not text and duplicates', () => {
    expect(parseWatchlist('["AAPL",42,null,"AAPL","WMT"]')).toEqual(['AAPL', 'WMT'])
  })

  it('adds a ticker at the end and removes it again', () => {
    const added = toggleTicker(['AAPL'], 'WMT')
    expect(added).toEqual(['AAPL', 'WMT'])
    expect(toggleTicker(added, 'AAPL')).toEqual(['WMT'])
  })

  it('returns a new list instead of changing the old one (React only sees new objects as a change)', () => {
    const list = ['AAPL']
    toggleTicker(list, 'MSFT')
    expect(list).toEqual(['AAPL'])
  })
})
