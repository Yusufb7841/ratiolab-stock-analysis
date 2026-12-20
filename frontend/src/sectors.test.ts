import { describe, expect, it } from 'vitest'
import { badgeLetters, sectorColor } from './sectors.ts'

describe('sector colours and badges', () => {
  it('gives each of the four sectors its own colour, the same as in the Chart Explorer', () => {
    expect(sectorColor('Consumer Discretionary')).toBe('--c1')
    expect(sectorColor('Consumer Staples')).toBe('--c2')
    expect(sectorColor('Health Care')).toBe('--c3')
    expect(sectorColor('Information Technology')).toBe('--c4')
    expect(sectorColor('Industrials')).toBe('--c5')
  })

  it('uses grey for a sector that is not in the list', () => {
    expect(sectorColor('Energy')).toBe('--muted')
  })

  it('shows the first two letters of the ticker', () => {
    expect(badgeLetters('AAPL')).toBe('AA')
    expect(badgeLetters('MRK')).toBe('MR')
  })
})
