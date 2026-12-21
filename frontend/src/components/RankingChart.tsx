import type { EChartsOption } from 'echarts'
import { cssColor } from '../colors.ts'
import { formatMetric, formatMetricAxis, type Metric } from '../metrics.ts'
import { axisStart, type RankedCompany } from '../rankings.ts'
import { useTheme } from '../appContext.ts'
import Chart from './Chart.tsx'

interface RankingChartProps {
  metric: Metric
  /** Already sorted; the first company is drawn at the top */
  ranked: RankedCompany[]
  onSelect: (ticker: string) => void
}

const BAR_ROW_HEIGHT = 34
/** Room for the company names left of the bars */
const NAME_WIDTH = 160

/**
 * Horizontal bars, one per company, in ranking order, with the value at the end of each bar. A click opens the company.
 * The company names are labels of a second, invisible series (bars of length 0 at the zero line) instead of axis labels:
 * ECharts finds every bar and every name again by the company name, so after another year or metric each company's
 * bar and name move together to its new rank (an axis label would jump at once while its bar is still moving).
 */
function RankingChart({ metric, ranked, onSelect }: RankingChartProps) {
  // The colours are read while drawing, so draw again (as a fresh chart) when the theme changes
  const theme = useTheme()
  // 0, or a round value below zero when a value is negative; the names stand left of it
  const start = axisStart(ranked.map((entry) => entry.value))
  const chartOption: EChartsOption = {
    grid: { left: NAME_WIDTH + 16, right: 72, top: 8, bottom: 8, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    xAxis: {
      type: 'value',
      min: start,
      axisLabel: { color: cssColor('--muted'), formatter: (value: number) => formatMetricAxis(metric.kind, value) },
      splitLine: { lineStyle: { color: cssColor('--border') } },
    },
    yAxis: {
      type: 'category',
      // inverse: the first company of the ranking is at the top
      inverse: true,
      data: ranked.map((entry) => entry.company.name),
      axisTick: { show: false },
      axisLine: { lineStyle: { color: cssColor('--border') } },
      // the names are drawn by the second series, so they move with their bars
      axisLabel: { show: false },
    },
    series: [
      {
        type: 'bar',
        barMaxWidth: 20,
        itemStyle: { color: cssColor('--accent') },
        // Rounded at the value end, square at zero. The value is written right of the bar: at its end for a positive value,
        // next to the zero line for a negative one (left of a negative bar its value would run into the company name)
        data: ranked.map((entry) => ({
          // the name lets ECharts find the company's bar again after a change
          name: entry.company.name,
          value: entry.value,
          itemStyle: { borderRadius: entry.value < 0 ? [4, 0, 0, 4] : [0, 4, 4, 0] },
        })),
        label: {
          show: true,
          position: 'right',
          color: cssColor('--text'),
          fontSize: 12,
          // the number counts along while the bar changes
          valueAnimation: true,
          formatter: (params) => formatMetric(metric.kind, params.value as number),
        },
        cursor: 'pointer',
      },
      {
        // The names: invisible bars in the same rows (barGap -100 %) from 0 to the start of the axis, with the name
        // written left of them, i.e. at the left edge of the chart
        type: 'bar',
        barGap: '-100%',
        barMaxWidth: 20,
        itemStyle: { color: 'transparent' },
        data: ranked.map((entry) => ({ name: entry.company.name, value: start })),
        label: {
          show: true,
          position: 'left',
          formatter: '{b}',
          color: cssColor('--text'),
          fontSize: 12,
          width: NAME_WIDTH,
          overflow: 'truncate',
        },
        tooltip: { show: false },
        cursor: 'pointer',
      },
    ],
  }

  return (
    <Chart key={theme}
      option={chartOption}
      // another year or metric: each company's bar and name move to the new rank
      animateChanges
      height={ranked.length * BAR_ROW_HEIGHT + 40}
      onClick={(dataIndex) => onSelect(ranked[dataIndex].company.ticker)}
    />
  )
}

export default RankingChart
