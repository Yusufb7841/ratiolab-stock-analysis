import { describe, expect, it } from 'vitest'
import { yearPrices } from './prices.ts'
import { sparklinePoints } from './sparkline.ts'
import { company } from './testData.ts'

describe('sparkline points', () => {
  it('spreads the values over the width, the highest at the top', () => {
    // 20 px high with 2 px padding: the lowest value at y = 18, the highest at y = 2
    expect(sparklinePoints([1, 2, 3], 100, 20)).toBe('0,18 50,10 100,2')
  })

  it('draws a flat series in the middle', () => {
    expect(sparklinePoints([5, 5, 5], 100, 20)).toBe('0,10 50,10 100,10')
  })
})

describe('year prices', () => {
  // Apple: the last weekly close of 2014 and the weekly closes of 2015 (shortened)
  const apple = company('AAPL', 'Apple Inc.', 'Information Technology', [], { 2015: -0.046 }, {
    2014: [112.01, 110.38],
    2015: [109.33, 126.6, 105.26],
  })

  it('starts with the last close of the year before, so the line starts where the change is measured from', () => {
    const prices = yearPrices(apple, 2015)
    expect(prices).toEqual([110.38, 109.33, 126.6, 105.26])
    // the line falls overall, matching the −4.6 %
    expect(prices![prices!.length - 1] < prices![0]).toBe(true)
  })

  it('is null when the year before or the year itself is missing', () => {
    expect(yearPrices(apple, 2014)).toBeNull()
    expect(yearPrices(apple, 2016)).toBeNull()
  })
})
