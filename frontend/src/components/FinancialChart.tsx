import type { EChartsOption } from 'echarts'
import { cssColor } from '../colors.ts'
import { formatMoney, formatMoneyAxis } from '../format.ts'
import { statementSeries, type Statement } from '../statements.ts'
import type { FinancialYear } from '../types.ts'
import { useTheme } from '../appContext.ts'
import Chart from './Chart.tsx'
import ChartOrTable from './ChartOrTable.tsx'

interface FinancialChartProps {
  statement: Statement
  financialYears: FinancialYear[]
}

// Bar colours from index.css, always in this order
const BAR_COLORS = ['--c1', '--c2', '--c3']

/** One statement chart (income statement, balance sheet or cash flow): grouped bars per fiscal year. */
function FinancialChart({ statement, financialYears }: FinancialChartProps) {
  // The colours are read while drawing, so draw again (as a fresh chart) when the theme changes
  const theme = useTheme()
  const series = statementSeries(financialYears, statement)

  const chartOption: EChartsOption = {
    grid: { left: 8, right: 8, top: 36, bottom: 8, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    legend: { top: 0, left: 0, icon: 'roundRect', itemWidth: 10, itemHeight: 10, textStyle: { color: cssColor('--muted') } },
    // One tooltip per fiscal year with all its values; the light band marks the year.
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      valueFormatter: (value) => (typeof value === 'number' ? formatMoney(value) : 'N/A'),
    },
    xAxis: {
      type: 'category',
      data: financialYears.map((year) => `FY${year.fiscalYear}`),
      axisLine: { lineStyle: { color: cssColor('--border') } },
      axisTick: { show: false },
      axisLabel: { color: cssColor('--muted') },
    },
    yAxis: {
      type: 'value',
      axisLabel: { color: cssColor('--muted'), formatter: formatMoneyAxis },
      splitLine: { lineStyle: { color: cssColor('--border') } },
    },
    series: series.map((bars, index) => ({
      type: 'bar',
      name: bars.label,
      barMaxWidth: 16,
      barGap: '12%', // a small gap between the bars of one year
      itemStyle: { color: cssColor(BAR_COLORS[index]) },
      // Rounded corners at the end of the bar, square at the zero line, also for negative values
      data: bars.values.map((value) => ({
        value,
        itemStyle: { borderRadius: value !== null && value < 0 ? [0, 0, 4, 4] : [4, 4, 0, 0] },
      })),
    })),
  }

  return (
    <section className="panel">
      <h3 className="panel-title">{statement.title}</h3>
      <p className="panel-subtitle muted">{statement.subtitle}</p>
      <ChartOrTable
        chart={<Chart key={theme} option={chartOption} height={240} />}
        caption={`${statement.title}, ${statement.subtitle}`}
        columns={[{ label: 'Fiscal year' }, ...series.map((bars) => ({ label: bars.label, numeric: true }))]}
        rows={financialYears.map((year, index) => ({
          key: String(year.fiscalYear),
          cells: [`FY${year.fiscalYear}`, ...series.map((bars) => formatMoney(bars.values[index]))],
        }))}
      />
    </section>
  )
}

export default FinancialChart
