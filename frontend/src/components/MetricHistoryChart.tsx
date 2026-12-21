import type { EChartsOption } from 'echarts'
import { useState } from 'react'
import { cssColor } from '../colors.ts'
import { historyValues, historyYears } from '../compare.ts'
import { formatMetric, formatMetricAxis, getMetric, type MetricKey } from '../metrics.ts'
import { historyTooltipHtml } from '../tooltip.ts'
import type { CompanySummary } from '../types.ts'
import { useTheme } from '../appContext.ts'
import Chart from './Chart.tsx'
import ChartOrTable from './ChartOrTable.tsx'
import MetricName from './MetricName.tsx'
import MetricSelect from './MetricSelect.tsx'

interface MetricHistoryChartProps {
  /** The picked companies in dropdown order; their line has the colour of their lane (blue, orange, teal) */
  companies: CompanySummary[]
}

const DEFAULT_HISTORY_METRIC: MetricKey = 'roe'

/** One metric of the picked companies across all their fiscal years: one line per company, a dot per year. */
function MetricHistoryChart({ companies }: MetricHistoryChartProps) {
  // The colours are read while drawing, so draw again (as a fresh chart) when the theme changes
  const theme = useTheme()
  const [metricKey, setMetricKey] = useState<MetricKey>(DEFAULT_HISTORY_METRIC)
  const metric = getMetric(metricKey)

  const years = historyYears(companies)
  const lines = companies.map((company, position) => ({
    company,
    color: cssColor(`--c${position + 1}`),
    values: historyValues(company, years, metricKey),
  }))

  const chartOption: EChartsOption = {
    grid: { left: 8, right: 16, top: 36, bottom: 8, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    legend: { top: 0, left: 0, icon: 'roundRect', itemWidth: 14, itemHeight: 3, textStyle: { color: cssColor('--muted') } },
    // One tooltip per fiscal year with every company's value, read from our own data (not from ECharts)
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const list = Array.isArray(params) ? params : [params]
        const index = list[0].dataIndex
        const rows = lines.map((line) => {
          const value = line.values[index]
          return { label: line.company.ticker, color: line.color, text: formatMetric(metric.kind, value), missing: value === null }
        })
        return historyTooltipHtml(`FY${years[index]}`, rows)
      },
    },
    xAxis: {
      type: 'category',
      data: years.map((year) => `FY${year}`),
      axisLine: { lineStyle: { color: cssColor('--border') } },
      axisTick: { show: false },
      axisLabel: { color: cssColor('--muted') },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLabel: { color: cssColor('--muted'), formatter: (value: number) => formatMetricAxis(metric.kind, value) },
      splitLine: { lineStyle: { color: cssColor('--border') } },
    },
    series: lines.map((line) => ({
      type: 'line',
      name: line.company.name,
      data: line.values,
      // A missing value is a gap in the line, not a drop to zero
      connectNulls: false,
      // A dot per fiscal year, with a white ring so it stays visible where lines cross
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { width: 2, color: line.color },
      itemStyle: { color: line.color, borderColor: cssColor('--surface'), borderWidth: 2 },
    })),
  }

  return (
    <div className="panel">
      <div className="chart-header">
        <div>
          <h2 className="panel-title">Metric history</h2>
          <p className="panel-subtitle muted">
            <MetricName metricKey={metricKey} /> per fiscal year
          </p>
        </div>
        <MetricSelect value={metricKey} onChange={setMetricKey} />
      </div>
      <ChartOrTable
        chart={<Chart key={theme} option={chartOption} height={300} />}
        caption={`${metric.label} per fiscal year`}
        columns={[{ label: 'Fiscal year' }, ...lines.map((line) => ({ label: line.company.name, numeric: true }))]}
        rows={years.map((year, index) => ({
          key: String(year),
          cells: [`FY${year}`, ...lines.map((line) => formatMetric(metric.kind, line.values[index]))],
        }))}
      />
      <p className="footnote">
        Fiscal years as reported by each company, so they end in different months (Apple in September, Walmart in
        January). A gap means the value is not available in the dataset.
      </p>
    </div>
  )
}

export default MetricHistoryChart
