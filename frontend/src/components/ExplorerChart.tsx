import type { EChartsOption } from 'echarts'
import { cssColor } from '../colors.ts'
import { median, type ExplorerPoint } from '../explorer.ts'
import { formatMetric, formatMetricAxis, type Metric } from '../metrics.ts'
import { sectorColor } from '../sectors.ts'
import { explorerTooltipHtml } from '../tooltip.ts'
import { useTheme } from '../appContext.ts'
import Chart from './Chart.tsx'
import ChartOrTable from './ChartOrTable.tsx'

interface ExplorerChartProps {
  points: ExplorerPoint[]
  /** All sectors of all companies: one series (and legend entry) each, even when some of its companies have no dot */
  sectors: string[]
  xMetric: Metric
  yMetric: Metric
  onSelect: (ticker: string) => void
}

/**
 * One dot per company for two metrics, coloured by sector and labelled with the ticker. A click opens the company.
 * One series per sector, so the legend lists the sectors; the colours come from sectors.ts (the same as the badges).
 */
function ExplorerChart({ points, sectors, xMetric, yMetric, onSelect }: ExplorerChartProps) {
  // The colours are read while drawing, so draw again (as a fresh chart) when the theme changes
  const theme = useTheme()
  const pointsBySector = sectors.map((sector) => points.filter((point) => point.company.sector === sector))

  const axis = (metric: Metric) => ({
    type: 'value' as const,
    scale: true,
    name: metric.label,
    nameLocation: 'middle' as const,
    nameTextStyle: { color: cssColor('--muted'), fontWeight: 600 },
    axisLabel: { color: cssColor('--muted'), formatter: (value: number) => formatMetricAxis(metric.kind, value) },
    axisLine: { lineStyle: { color: cssColor('--border') } },
    splitLine: { lineStyle: { color: cssColor('--border') } },
  })

  // Dashed reference lines at the median of each axis (over the companies with a dot)
  const medianX = median(points.map((point) => point.x))
  const medianY = median(points.map((point) => point.y))
  const referenceLines =
    medianX === null || medianY === null
      ? []
      : [
          {
            type: 'scatter' as const,
            name: 'Median',
            data: [],
            silent: true,
            markLine: {
              silent: true,
              symbol: 'none',
              lineStyle: { type: 'dashed' as const, color: cssColor('--muted'), width: 1 },
              label: { color: cssColor('--muted'), fontSize: 12 },
              data: [
                { xAxis: medianX, label: { formatter: `median ${formatMetric(xMetric.kind, medianX)}`, position: 'end' as const } },
                // inside the chart, above the right end of the line (outside it would be cut off at the edge)
                { yAxis: medianY, label: { formatter: `median ${formatMetric(yMetric.kind, medianY)}`, position: 'insideEndTop' as const } },
              ],
            },
          },
        ]

  const chartOption: EChartsOption = {
    // The axis names are kept inside the margins too (outerBoundsContain: 'all')
    grid: { left: 8, right: 24, top: 40, bottom: 8, outerBoundsMode: 'same', outerBoundsContain: 'all' },
    // Only the sectors in the legend (not the reference lines)
    legend: { data: sectors, top: 0, left: 0, icon: 'circle', itemWidth: 10, itemHeight: 10, textStyle: { color: cssColor('--muted') } },
    tooltip: {
      trigger: 'item',
      formatter: (params) => {
        const item = Array.isArray(params) ? params[0] : params
        const point = pointsBySector[item.seriesIndex ?? 0][item.dataIndex]
        return explorerTooltipHtml(point.company.name, [
          { label: xMetric.label, text: formatMetric(xMetric.kind, point.x) },
          { label: yMetric.label, text: formatMetric(yMetric.kind, point.y) },
        ])
      },
    },
    xAxis: { ...axis(xMetric), nameGap: 28 },
    yAxis: { ...axis(yMetric), nameGap: 52 },
    series: pointsBySector.map((sectorPoints, index) => ({
      type: 'scatter',
      name: sectors[index],
      data: sectorPoints.map((point) => ({ value: [point.x, point.y], name: point.company.ticker })),
      // 12 px dots with a white ring, so they stay visible where they overlap
      symbolSize: 12,
      itemStyle: { color: cssColor(sectorColor(sectors[index])), borderColor: cssColor('--surface'), borderWidth: 2 },
      // The ticker next to each dot; labels that would overlap are moved apart
      label: { show: true, position: 'right', formatter: '{b}', color: cssColor('--text'), fontSize: 12 },
      labelLayout: { moveOverlap: 'shiftY' },
      cursor: 'pointer',
    })),
  }
  // The reference lines come after the sector series, so the click and tooltip positions of the dots stay the same
  chartOption.series = [...(chartOption.series as object[]), ...referenceLines] as EChartsOption['series']

  // The table: one row per dot, sorted by name
  const tableRows = [...points]
    .sort((a, b) => a.company.name.localeCompare(b.company.name))
    .map((point) => ({
      key: point.company.ticker,
      cells: [point.company.name, point.company.sector, formatMetric(xMetric.kind, point.x), formatMetric(yMetric.kind, point.y)],
    }))

  return (
    <ChartOrTable
      chart={
        <Chart
          key={theme}
          option={chartOption}
          height={420}
          onClick={(dataIndex, seriesIndex) => onSelect(pointsBySector[seriesIndex][dataIndex].company.ticker)}
        />
      }
      caption={`${yMetric.label} and ${xMetric.label} by company`}
      columns={[{ label: 'Company' }, { label: 'Sector' }, { label: xMetric.label, numeric: true }, { label: yMetric.label, numeric: true }]}
      rows={tableRows}
    />
  )
}

export default ExplorerChart
