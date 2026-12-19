import type { EChartsOption } from 'echarts'
import { useState } from 'react'
import { cssColor } from '../colors.ts'
import { formatPercent, formatPrice } from '../format.ts'
import { DEFAULT_PRICE_RANGE, PRICE_RANGES, priceChange, pricesInRange, type PriceRange } from '../prices.ts'
import type { PricePoint } from '../types.ts'
import Chart from './Chart.tsx'

interface PriceChartProps {
  /** All daily prices of the company, sorted by date */
  prices: PricePoint[]
}

/** The price chart of one company with the range buttons. Green if the price rose over the range, red if it fell. */
function PriceChart({ prices }: PriceChartProps) {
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
    // No animation: when the range changes, ECharts would otherwise morph the old line into the new one,
    // and the in-between shapes show prices that never existed.
    animation: false,
    // The axis labels are kept inside these margins.
    grid: { left: 8, right: 16, top: 12, bottom: 8, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        // With trigger 'axis', ECharts passes a list with one entry per line; this chart has one line.
        const point = Array.isArray(params) ? params[0] : params
        const [date, close] = point.value as [string, number]
        return `${date}<br><strong>${formatPrice(close)}</strong>`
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
        data: visiblePrices.map((point) => [point.date, point.close]),
        showSymbol: false,
        lineStyle: { width: 2, color: lineColor },
        itemStyle: { color: lineColor },
      },
    ],
  }

  return (
    <div className="panel">
      <div className="chart-header">
        <p className="price-change">
          {change !== null && (
            <span className={rising ? 'pos' : 'neg'}>
              {rising ? '▲' : '▼'} {formatPercent(change, true)}
            </span>
          )}{' '}
          <span className="muted">
            {firstDate} – {lastDate}
          </span>
        </p>
        <div className="segmented" role="group" aria-label="Time range">
          {PRICE_RANGES.map((item) => (
            <button key={item} type="button" aria-pressed={item === range} onClick={() => setRange(item)}>
              {item}
            </button>
          ))}
        </div>
      </div>
      <Chart option={chartOption} height={300} />
      <p className="footnote">Split-adjusted closing prices, dividends not included.</p>
    </div>
  )
}

export default PriceChart
