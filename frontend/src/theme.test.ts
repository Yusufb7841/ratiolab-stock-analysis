import { describe, expect, it } from 'vitest'
import { startTheme } from './theme.ts'

describe('start theme', () => {
  it('uses the saved choice', () => {
    expect(startTheme('dark', false)).toBe('dark')
    expect(startTheme('light', true)).toBe('light')
  })

  it('follows the system setting when nothing valid is saved', () => {
    expect(startTheme(null, true)).toBe('dark')
    expect(startTheme(null, false)).toBe('light')
    expect(startTheme('purple', true)).toBe('dark')
  })
})
