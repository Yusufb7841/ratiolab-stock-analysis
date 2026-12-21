import type { EChartsOption } from 'echarts'
import { useEffect, useState } from 'react'
import { fetchPrices } from '../api.ts'
import { cssColor } from '../colors.ts'
import { formatDate, formatPercent, formatPercentAxis, formatPrice } from '../format.ts'
import { changeSinceStart, pricesForTable, pricesInRange, type PriceRange } from '../prices.ts'
import { comparisonTooltipHtml } from '../tooltip.ts'
import type { CompanySummary, PricePoint } from '../types.ts'
import { useTheme } from '../appContext.ts'
import Chart from './Chart.tsx'
import ChangeLabel from './ChangeLabel.tsx'
import ChartOrTable from './ChartOrTable.tsx'
import RangeButtons from './RangeButtons.tsx'
import { ErrorState } from './PageState.tsx'

interface PerformanceChartProps {
  /** The picked companies in dropdown order; their line has the colour of their lane (blue, orange, teal) */
  companies: CompanySummary[]
  range: PriceRange
  onRangeChange: (range: PriceRange) => void
}

const CHART_HEIGHT = 320

/**
 * Price performance of the picked companies: every line shows the change since the first day of the range,
 * so all lines start at 0 %. The tooltip also shows the real price.
 * The page gives this component a new key when the picks change, so it starts fresh and loads their prices.
 */
function PerformanceChart({ companies, range, onRangeChange }: PerformanceChartProps) {
  // The colours are read while drawing, so draw again (as a fresh chart) when the theme changes
  const theme = useTheme()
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
    return <ErrorState what="The prices" detail={error} />
  }

  const lines = prices
    ? companies.map((company, position) => ({
        company,
        color: cssColor(`--c${position + 1}`),
        points: changeSinceStart(pricesInRange(prices[position], range)),
      }))
    : []
  const startDate = lines[0]?.points[0]?.date

  const chartOption: EChartsOption = {
    // Room on the right for the labels at the end of the lines
    grid: { left: 8, right: 84, top: 36, bottom: 8, outerBoundsMode: 'same', outerBoundsContain: 'axisLabel' },
    legend: { top: 0, left: 0, icon: 'roundRect', itemWidth: 14, itemHeight: 3, textStyle: { color: cssColor('--muted') } },
    // One tooltip per day: a compact row per company with the change and the real price
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const list = Array.isArray(params) ? params : [params]
        const date = (list[0].value as [string, number, number])[0]
        const rows = list.map((item) => {
          const [, change, close] = item.value as [string, number, number]
          // The ticker keeps the tooltip short; the legend shows the full names
          return { label: lines[item.seriesIndex ?? 0].company.ticker, color: String(item.color), change, close }
        })
        return comparisonTooltipHtml(date, rows)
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
      axisLabel: { color: cssColor('--muted'), formatter: (value: number) => formatPercentAxis(value, true) },
      splitLine: { lineStyle: { color: cssColor('--border') } },
    },
    series: lines.map((line, position) => ({
      type: 'line',
      name: line.company.name,
      // [date, change, real price]; the chart uses the first two, the tooltip all three
      data: line.points.map((point) => [point.date, point.change, point.close]),
      showSymbol: false,
      lineStyle: { width: 2, color: line.color },
      itemStyle: { color: line.color },
      // A label at the end of the line, e.g. "AAPL +7.9%"; labels that would overlap are moved apart.
      endLabel: {
        show: true,
        color: cssColor('--text'),
        fontSize: 12,
        formatter: (params) => `${line.company.ticker} ${formatPercent((params.value as [string, number])[1], true)}`,
      },
      labelLayout: { moveOverlap: 'shiftY' },
      // A dashed line at 0 %, the common starting point (drawn once)
      markLine:
        position === 0
          ? {
              silent: true,
              symbol: 'none',
              label: { show: false },
              lineStyle: { color: cssColor('--muted'), type: 'dashed', width: 1 },
              data: [{ yAxis: 0 }],
            }
          : undefined,
    })),
  }

  return (
    <div className="panel">
      <div className="chart-header">
        <div>
          <h2 className="panel-title">Price performance</h2>
          <p className="panel-subtitle muted">
            {startDate ? `Change since ${formatDate(startDate)}` : 'Loading prices…'}
          </p>
        </div>
        <RangeButtons value={range} onChange={onRangeChange} />
      </div>
      {prices ? (
        <ChartOrTable
          chart={<Chart key={theme} option={chartOption} height={CHART_HEIGHT} />}
          caption="Change since the first day of the range and closing price, per company"
          columns={[{ label: 'Date' }, ...lines.map((line) => ({ label: line.company.name, numeric: true }))]}
          rows={pricesForTable(lines[0]?.points ?? []).map((day) => ({
            key: day.date,
            // all companies have the same trading days, so each finds its value for this date
            cells: [
              formatDate(day.date),
              ...lines.map((line) => {
                const point = line.points.find((p) => p.date === day.date)
                return point ? (
                  <span key={line.company.ticker}>
                    <ChangeLabel change={point.change} /> ({formatPrice(point.close)})
                  </span>
                ) : (
                  'N/A'
                )
              }),
            ],
          }))}
        />
      ) : (
        <div style={{ height: CHART_HEIGHT }} />
      )}
      <p className="footnote">Split-adjusted closing prices, dividends not included.</p>
    </div>
  )
}

export default PerformanceChart
