import { describe, expect, it } from 'vitest'
import { DEFAULT_PRICE_RANGE, priceChange, pricesInRange, PRICE_RANGES } from './prices.ts'
import type { PricePoint } from './types.ts'

// Real Apple split-adjusted closes on the range start dates, plus the trading day before each start date
const apple: PricePoint[] = [
  { date: '2010-01-04', close: 30.5728568571 },
  { date: '2011-12-29', close: 57.8742867142 },
  { date: '2011-12-30', close: 57.8571434285 },
  { date: '2015-12-29', close: 108.739998 },
  { date: '2015-12-30', close: 107.32 },
  { date: '2016-06-29', close: 94.400002 },
  { date: '2016-06-30', close: 95.599998 },
  { date: '2016-11-29', close: 111.459999 },
  { date: '2016-11-30', close: 110.519997 },
  { date: '2016-12-30', close: 115.82 },
]

const dates = (points: PricePoint[]) => points.map((point) => point.date)

describe('price ranges', () => {
  it('offers 1M, 6M, 1Y, 5Y and Max, with 1Y selected first', () => {
    expect(PRICE_RANGES).toEqual(['1M', '6M', '1Y', '5Y', 'Max'])
    expect(DEFAULT_PRICE_RANGE).toBe('1Y')
  })

  it('counts each range back from 2016-12-30 and includes the start day itself', () => {
    expect(dates(pricesInRange(apple, '1M'))).toEqual(['2016-11-30', '2016-12-30'])
    expect(dates(pricesInRange(apple, '6M'))).toEqual(['2016-06-30', '2016-11-29', '2016-11-30', '2016-12-30'])
    expect(pricesInRange(apple, '1Y')[0].date).toBe('2015-12-30')
    expect(pricesInRange(apple, '5Y')[0].date).toBe('2011-12-30')
  })

  it('keeps every price for Max', () => {
    expect(pricesInRange(apple, 'Max')).toEqual(apple)
  })
})

describe('price change', () => {
  it('compares the last price with the first price of the range', () => {
    // Apple 1Y: 107.32 on 2015-12-30 -> 115.82 on 2016-12-30
    expect(priceChange(pricesInRange(apple, '1Y'))).toBeCloseTo(0.0792, 4)
  })

  it('is negative when the price fell', () => {
    // 2015-12-29 -> 2016-06-29: 108.74 -> 94.40
    expect(priceChange([apple[3], apple[5]])).toBeCloseTo(-0.1319, 4)
  })

  it('is zero when the price did not change, which counts as rising', () => {
    expect(priceChange([{ date: '2016-12-29', close: 50 }, { date: '2016-12-30', close: 50 }])).toBe(0)
  })

  it('is null with fewer than two prices', () => {
    expect(priceChange([])).toBeNull()
    expect(priceChange([apple[0]])).toBeNull()
  })
})
