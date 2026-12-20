import { format, type EChartsOption } from 'echarts'
import { useEffect, useState } from 'react'
import { fetchPrices } from '../api.ts'
import { cssColor } from '../colors.ts'
import { indexToHundred, pricesInRange, type PriceRange } from '../prices.ts'
import type { CompanySummary, PricePoint } from '../types.ts'
import Chart from './Chart.tsx'
import RangeButtons from './RangeButtons.tsx'

interface PerformanceChartProps {
  /** The picked companies in dropdown order; their line has the colour of their lane (blue, orange, teal) */
  companies: CompanySummary[]
  range: PriceRange
  onRangeChange: (range: PriceRange) => void
}

const CHART_HEIGHT = 320

/**
 * Price performance of the picked companies: every line starts at 100 on the first day of the range.
 * The page gives this component a new key when the picks change, so it starts fresh and loads their prices.
 */
function PerformanceChart({ companies, range, onRangeChange }: PerformanceChartProps) {
  // One list of daily prices per company, in the same order as `companies`
  const [prices, setPrices] = useState<PricePoint[][] | null>(null)
  const [error, setError] = useState<string | null>(null)

  // The tickers as one text, e.g. "AAPL,MSFT". The page builds a new companies list on every render,
  // so the effect depends on this text: it loads again only when the companies really change.
  const tickers = companies.map((company) => company.ticker).join(',')

  useEffect(() => {
    // Ignore the answer if the component was replaced before it arrived.
    let ignore = false
    // The requests run at the same time; the chart waits for all of them.
    Promise.all(tickers.split(',').map((ticker) => fetchPrices(ticker)))
      .then((data) => {
        if (!ignore) setPrices(data)
      })
      .catch((err: unknown) => {
        if (!ignore) setError(err instanceof Error ? err.message : 'Unknown error')
      })
    return () => {
      ignore = true
    }
  }, [tickers])

  if (error) {
    return <p className="error">The prices could not be loaded. {error}</p>
  }

  const lines = prices
    ? companies.map((company, position) => ({
        company,
        color: cssColor(`--c${position + 1}`),
        points: indexToHundred(pricesInRange(prices[position], range)),
      }))
    : []
  const startDate = lines[0]?.points[0]?.date

  const chartOption: EChartsOption = {
    grid: { left: 8, right: 16, top: 36, bottom: 8, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    legend: { top: 0, left: 0, icon: 'roundRect', itemWidth: 14, itemHeight: 3, textStyle: { color: cssColor('--muted') } },
    // One tooltip per day with the value of every company
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const list = Array.isArray(params) ? params : [params]
        const date = (list[0].value as [string, number])[0]
        const rows = list.map((item) => {
          const value = (item.value as [string, number])[1]
          // Company names are data, so they are escaped before they go into the tooltip's HTML.
          return `${item.marker} ${format.encodeHTML(item.seriesName ?? '')}: <strong>${value.toFixed(1)}</strong>`
        })
        return [date, ...rows].join('<br>')
      },
    },
    xAxis: {
      type: 'time',
      axisLine: { lineStyle: { color: cssColor('--border') } },
      axisLabel: { color: cssColor('--muted') },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLabel: { color: cssColor('--muted') },
      splitLine: { lineStyle: { color: cssColor('--border') } },
    },
    series: lines.map((line, position) => ({
      type: 'line',
      name: line.company.name,
      data: line.points.map((point) => [point.date, point.value]),
      showSymbol: false,
      lineStyle: { width: 2, color: line.color },
      itemStyle: { color: line.color },
      // A dashed line at 100, the common starting point (drawn once)
      markLine:
        position === 0
          ? {
              silent: true,
              symbol: 'none',
              label: { show: false },
              lineStyle: { color: cssColor('--muted'), type: 'dashed', width: 1 },
              data: [{ yAxis: 100 }],
            }
          : undefined,
    })),
  }

  return (
    <div className="panel">
      <div className="chart-header">
        <p className="price-change muted">{startDate ? `All lines start at 100 on ${startDate}` : 'Loading prices…'}</p>
        <RangeButtons value={range} onChange={onRangeChange} />
      </div>
      {prices ? <Chart option={chartOption} height={CHART_HEIGHT} /> : <div style={{ height: CHART_HEIGHT }} />}
      <p className="footnote">Split-adjusted closing prices, dividends not included.</p>
    </div>
  )
}

export default PerformanceChart
