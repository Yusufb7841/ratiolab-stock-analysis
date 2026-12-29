// @vitest-environment jsdom
import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import Chart from './Chart.tsx'

// A stand-in for ECharts that only remembers which of its functions were called, in this order
const calls: string[] = []
vi.mock('echarts', () => ({
  init: () => ({
    resize: () => calls.push('resize'),
    setOption: () => calls.push('setOption'),
    dispose: () => {},
    on: () => {},
    off: () => {},
  }),
}))
window.matchMedia = () => ({ matches: false }) as MediaQueryList

afterEach(cleanup)

it('fits the drawing to a new height before it draws again (ranking: 10 companies → 2)', () => {
  const { rerender } = render(<Chart option={{}} height={380} />)
  calls.length = 0
  rerender(<Chart option={{}} height={108} />)
  expect(calls).toEqual(['resize', 'setOption'])
})
