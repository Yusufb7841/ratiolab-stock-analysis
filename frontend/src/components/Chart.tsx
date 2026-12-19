import * as echarts from 'echarts'
import { useEffect, useRef } from 'react'

interface ChartProps {
  option: echarts.EChartsOption
  height: number
}

/**
 * Shows one ECharts chart. ECharts is not a React library: React only provides the <div>, and ECharts draws into it.
 * useRef keeps the <div> and the chart object between renders without causing new renders.
 */
function Chart({ option, height }: ChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  // Create the chart once the <div> is on the page; remove it when the component disappears.
  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    // SVG renderer: sharp lines at any zoom, and the drawn chart can be inspected like normal HTML.
    const chart = echarts.init(container, null, { renderer: 'svg' })
    chartRef.current = chart
    const resize = () => chart.resize()
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      chart.dispose()
      chartRef.current = null
    }
  }, [])

  // Draw again whenever the option changes, e.g. after a click on another time range.
  // No animation: ECharts would otherwise morph the old chart into the new one, and the in-between
  // shapes show values that never existed (seen as stray lines in the price chart).
  useEffect(() => {
    chartRef.current?.setOption({ animation: false, aria: { enabled: true }, ...option }, { notMerge: true })
  }, [option])

  return <div ref={containerRef} style={{ height }} />
}

export default Chart
