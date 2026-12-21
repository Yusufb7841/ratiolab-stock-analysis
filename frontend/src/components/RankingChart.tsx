import type { EChartsOption } from 'echarts'
import { Link } from 'react-router'
import { cssColor } from '../colors.ts'
import { formatMetric, formatMetricAxis, type Metric } from '../metrics.ts'
import type { RankedCompany } from '../rankings.ts'
import { useTheme } from '../appContext.ts'
import Chart from './Chart.tsx'
import ChartOrTable from './ChartOrTable.tsx'

interface RankingChartProps {
  metric: Metric
  /** Already sorted; the first company is drawn at the top */
  ranked: RankedCompany[]
  onSelect: (ticker: string) => void
}

const BAR_ROW_HEIGHT = 34

/** Horizontal bars, one per company, in ranking order, with the value at the end of each bar. A click opens the company. */
function RankingChart({ metric, ranked, onSelect }: RankingChartProps) {
  // The colours are read while drawing, so draw again (as a fresh chart) when the theme changes
  const theme = useTheme()
  const chartOption: EChartsOption = {
    grid: { left: 8, right: 72, top: 8, bottom: 8, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    xAxis: {
      type: 'value',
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
      axisLabel: { color: cssColor('--text'), width: 160, overflow: 'truncate' },
    },
    series: [
      {
        type: 'bar',
        barMaxWidth: 20,
        itemStyle: { color: cssColor('--accent') },
        // Rounded at the value end, square at zero; the value is written at the end of the bar
        data: ranked.map((entry) => ({
          value: entry.value,
          itemStyle: { borderRadius: entry.value < 0 ? [4, 0, 0, 4] : [0, 4, 4, 0] },
          label: { position: entry.value < 0 ? 'left' : 'right' },
        })),
        label: {
          show: true,
          color: cssColor('--text'),
          fontSize: 12,
          formatter: (params) => formatMetric(metric.kind, params.value as number),
        },
        cursor: 'pointer',
      },
    ],
  }

  return (
    <ChartOrTable
      chart={
        <Chart
          key={theme}
          option={chartOption}
          height={ranked.length * BAR_ROW_HEIGHT + 40}
          onClick={(dataIndex) => onSelect(ranked[dataIndex].company.ticker)}
        />
      }
      caption={`${metric.label} by company, in ranking order`}
      columns={[{ label: 'Rank', numeric: true }, { label: 'Company' }, { label: metric.label, numeric: true }]}
      rows={ranked.map((entry, index) => ({
        key: entry.company.ticker,
        cells: [
          index + 1,
          <Link key="name" to={`/companies/${entry.company.ticker}`}>
            {entry.company.name}
          </Link>,
          formatMetric(metric.kind, entry.value),
        ],
      }))}
    />
  )
}

export default RankingChart
