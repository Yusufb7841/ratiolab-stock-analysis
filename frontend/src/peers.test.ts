import { describe, expect, it } from 'vitest'
import { peersToCompare, sectorPeers } from './peers.ts'
import { company, year } from './testData.ts'

// Real FY2015 market caps (rounded)
const apple = company('AAPL', 'Apple Inc.', 'Information Technology', [year(2015, { estimatedMarketCap: 660e9 })])
const microsoft = company('MSFT', 'Microsoft Corp.', 'Information Technology', [year(2015, { estimatedMarketCap: 361e9 })])
const intel = company('INTC', 'Intel Corp.', 'Information Technology', [year(2015, { estimatedMarketCap: 166e9 })])
const cisco = company('CSCO', 'Cisco Systems', 'Information Technology', [year(2015, { estimatedMarketCap: 145e9 })])
const walmart = company('WMT', 'Wal-Mart Stores', 'Consumer Staples', [year(2015, { estimatedMarketCap: 274e9 })])
const noValue = company('NOVL', 'No Value Inc.', 'Information Technology')
const all = [intel, walmart, noValue, apple, cisco, microsoft]

describe('sector peers', () => {
  it('lists the companies of the same sector, the company itself included, largest first', () => {
    const peers = sectorPeers(all, 'INTC', 'Information Technology', 2015)
    expect(peers.map((c) => c.ticker)).toEqual(['AAPL', 'MSFT', 'INTC', 'CSCO', 'NOVL'])
  })

  it('is only the company itself when no other company has its sector', () => {
    expect(sectorPeers(all, 'WMT', 'Consumer Staples', 2015).map((c) => c.ticker)).toEqual(['WMT'])
  })

  it('compares the company with its two largest peers', () => {
    const peers = sectorPeers(all, 'INTC', 'Information Technology', 2015)
    expect(peersToCompare(peers, 'INTC')).toEqual(['INTC', 'AAPL', 'MSFT'])
  })
})
