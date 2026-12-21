import type { EChartsOption } from 'echarts'
import { useState } from 'react'
import { cssColor } from '../colors.ts'
import { formatDate, formatPrice } from '../format.ts'
import { changeSinceStart, DEFAULT_PRICE_RANGE, priceChange, pricesForTable, pricesInRange, type PriceRange } from '../prices.ts'
import { priceTooltipHtml } from '../tooltip.ts'
import type { PricePoint } from '../types.ts'
import ChangeLabel from './ChangeLabel.tsx'
import { useTheme } from '../appContext.ts'
import Chart from './Chart.tsx'
import ChartOrTable from './ChartOrTable.tsx'
import RangeButtons from './RangeButtons.tsx'

interface PriceChartProps {
  /** All daily prices of the company, sorted by date */
  prices: PricePoint[]
}

/** The price chart of one company with the range buttons. Green if the price rose over the range, red if it fell. */
function PriceChart({ prices }: PriceChartProps) {
  // The colours are read while drawing, so draw again (as a fresh chart) when the theme changes
  const theme = useTheme()
  const [range, setRange] = useState<PriceRange>(DEFAULT_PRICE_RANGE)

  if (prices.length === 0) {
    return <p className="muted">No prices in the dataset.</p>
  }

  const visiblePrices = pricesInRange(prices, range)
  const change = priceChange(visiblePrices)
  const rising = change === null || change >= 0
  const lineColor = cssColor(rising ? '--pos' : '--neg')
  const firstDate = visiblePrices[0].date
  const lastDate = visiblePrices[visiblePrices.length - 1].date

  const chartOption: EChartsOption = {
    // The axis labels are kept inside these margins.
    grid: { left: 8, right: 16, top: 12, bottom: 8, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    // The price that day and the change since the first day of the range
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        // With trigger 'axis', ECharts passes a list with one entry per line; this chart has one line.
        const point = Array.isArray(params) ? params[0] : params
        const [date, close, change] = point.value as [string, number, number]
        return priceTooltipHtml(date, close, change)
      },
    },
    xAxis: {
      type: 'time',
      axisLine: { lineStyle: { color: cssColor('--border') } },
      axisLabel: { color: cssColor('--muted') },
    },
    yAxis: {
      type: 'value',
      scale: true, // start near the lowest price instead of at 0
      axisLabel: { color: cssColor('--muted'), formatter: (value: number) => `$${value}` },
      splitLine: { lineStyle: { color: cssColor('--border') } },
    },
    series: [
      {
        type: 'line',
        name: 'Close',
        // [date, price, change since the first day]; the chart uses the first two, the tooltip all three
        data: changeSinceStart(visiblePrices).map((point) => [point.date, point.close, point.change]),
        showSymbol: false,
        lineStyle: { width: 2, color: lineColor },
        itemStyle: { color: lineColor },
      },
    ],
  }

  return (
    <div className="panel">
      <div className="chart-header">
        <div>
          <h2 className="panel-title">Share price</h2>
          <p className="panel-subtitle price-change">
            {change !== null && <ChangeLabel change={change} />}{' '}
            <span className="muted">
              {formatDate(firstDate)} – {formatDate(lastDate)}
            </span>
          </p>
        </div>
        <RangeButtons value={range} onChange={setRange} />
      </div>
      <ChartOrTable
        chart={<Chart key={theme} option={chartOption} height={300} />}
        caption="Closing price and change since the first day of the range"
        columns={[{ label: 'Date' }, { label: 'Close', numeric: true }, { label: 'Change since start', numeric: true }]}
        rows={pricesForTable(changeSinceStart(visiblePrices)).map((point) => ({
          key: point.date,
          cells: [formatDate(point.date), formatPrice(point.close), <ChangeLabel key="change" change={point.change} />],
        }))}
      />
      <p className="footnote">Split-adjusted closing prices, dividends not included.</p>
    </div>
  )
}

export default PriceChart
