import { describe, expect, it } from 'vitest'
import { changeSinceStart, DEFAULT_PRICE_RANGE, PRICE_RANGES, priceChange, pricesForTable, pricesInRange } from './prices.ts'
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

// Real Microsoft split-adjusted closes at the start and end of the 1Y range
const microsoft: PricePoint[] = [
  { date: '2015-12-30', close: 56.310001 },
  { date: '2016-12-30', close: 62.139999 },
]

describe('change since the start', () => {
  it('starts every line at exactly 0 %, whatever the share price', () => {
    expect(changeSinceStart(pricesInRange(apple, '1Y'))[0]).toEqual({ date: '2015-12-30', change: 0, close: 107.32 })
    expect(changeSinceStart(microsoft)[0].change).toBe(0)
  })

  it('shows the real 1-year development (Apple +7.92 %, Microsoft +10.35 %)', () => {
    expect(changeSinceStart(pricesInRange(apple, '1Y')).at(-1)?.change).toBeCloseTo(0.0792, 4)
    expect(changeSinceStart(microsoft).at(-1)?.change).toBeCloseTo(0.1035, 4)
  })

  it('is negative when the price fell', () => {
    // 2015-12-29 -> 2016-06-29: 108.74 -> 94.40
    expect(changeSinceStart([apple[3], apple[5]])[1].change).toBeCloseTo(-0.1319, 4)
  })

  it('ends with the price change of the whole range', () => {
    const range = pricesInRange(apple, '5Y')
    expect(changeSinceStart(range).at(-1)?.change).toBeCloseTo(priceChange(range) as number, 12)
  })

  it('keeps the dates and the real prices, and returns an empty list for no prices', () => {
    expect(changeSinceStart(microsoft).map((point) => [point.date, point.close])).toEqual([
      ['2015-12-30', 56.310001],
      ['2016-12-30', 62.139999],
    ])
    expect(changeSinceStart([])).toEqual([])
  })
})

describe('price table rows', () => {
  it('keeps every day for a short range', () => {
    const days = [{ date: '2016-12-28' }, { date: '2016-12-29' }, { date: '2016-12-30' }]
    expect(pricesForTable(days)).toEqual(days)
  })

  it('keeps the first day and the last trading day of each month for a long range', () => {
    // 40 trading days from 1 Nov 2016 (weekends skipped)
    const days: { date: string }[] = []
    for (let d = new Date(Date.UTC(2016, 10, 1)); days.length < 40; d.setUTCDate(d.getUTCDate() + 1)) {
      if (d.getUTCDay() !== 0 && d.getUTCDay() !== 6) days.push({ date: d.toISOString().slice(0, 10) })
    }
    expect(pricesForTable(days).map((day) => day.date)).toEqual(['2016-11-01', '2016-11-30', days[days.length - 1].date])
  })
})

