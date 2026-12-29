import * as echarts from 'echarts'
import { useEffect, useRef } from 'react'
import { cssColor } from '../colors.ts'
import { prefersReducedMotion } from '../motion.ts'

interface ChartProps {
  option: echarts.EChartsOption
  height: number
  /**
   * Called with the position of the clicked data point (e.g. the bar), the number of its series and its name
   * (in the treemap the ticker, because its boxes are nested and have no simple position)
   */
  onClick?: (dataIndex: number, seriesIndex: number, name: string) => void
  /**
   * Let a change (another year or metric) move the marks to their new place instead of redrawing at once.
   * Only for charts whose marks keep their identity: dots and bars named by company. The first drawing stays instant.
   */
  animateChanges?: boolean
}

/**
 * Shows one ECharts chart. ECharts is not a React library: React only provides the <div>, and ECharts draws into it.
 * useRef keeps the <div> and the chart object between renders without causing new renders.
 */
function Chart({ option, height, onClick, animateChanges = false }: ChartProps) {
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

  // Fit the drawing to a new height, e.g. a ranking with 2 instead of 10 companies. ECharts does not notice a new size
  // by itself. Stands before the next effect, so the new option is already drawn in the new size.
  useEffect(() => {
    chartRef.current?.resize()
  }, [height])

  // Draw again whenever the option changes, e.g. after a click on another time range.
  // No animation by default: ECharts would otherwise morph the old chart into the new one, and the in-between
  // shapes show values that never existed (seen as stray lines in the price chart).
  // With animateChanges, ECharts finds each dot or bar again by its name and moves it to its new place
  // (0 ms for the first drawing, 600 ms for every change); never with "reduce motion".
  // Every chart also uses the font of the page (ECharts would otherwise use a plain "sans-serif"), and its tooltip
  // takes the card colours of the current theme (ECharts' own default is a white box).
  useEffect(() => {
    const fontFamily = getComputedStyle(document.documentElement).fontFamily
    const tooltipColors = {
      backgroundColor: cssColor('--surface'),
      borderColor: cssColor('--border'),
      textStyle: { color: cssColor('--text') },
    }
    const tooltip = option.tooltip && !Array.isArray(option.tooltip) ? { ...tooltipColors, ...option.tooltip } : option.tooltip
    const motion =
      animateChanges && !prefersReducedMotion()
        ? { animation: true, animationDuration: 0, animationDurationUpdate: 600, animationEasingUpdate: 'cubicOut' as const }
        : { animation: false }
    chartRef.current?.setOption(
      { ...motion, aria: { enabled: true }, textStyle: { fontFamily }, ...option, tooltip },
      { notMerge: true },
    )
  }, [option, animateChanges])

  // Clicks on a data point reach the page through onClick (connected again when the function changes).
  useEffect(() => {
    const chart = chartRef.current
    if (!chart || !onClick) return
    const handleClick = (params: echarts.ECElementEvent) =>
      onClick(params.dataIndex, params.seriesIndex ?? 0, params.name)
    chart.on('click', handleClick)
    return () => {
      chart.off('click', handleClick)
    }
  }, [onClick])

  return <div ref={containerRef} style={{ height }} />
}

export default Chart
