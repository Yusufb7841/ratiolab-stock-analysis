import type { EChartsOption } from 'echarts'
import { cssColor } from '../colors.ts'
import { CHANGE_SHADES, changeShade, type MapCompany, type MapSector } from '../dashboard.ts'
import { formatChange } from '../format.ts'
import { marketMapTooltipHtml } from '../tooltip.ts'
import Chart from './Chart.tsx'

interface MarketMapProps {
  sectors: MapSector[]
  onSelect: (ticker: string) => void
}

/** The fill and text colour of a company's box: dark shades get white text, light shades dark text. */
function boxColors(change: number | null): { fill: string; text: string } {
  if (change === null) {
    return { fill: cssColor('--border'), text: cssColor('--text') }
  }
  const shade = CHANGE_SHADES.find((entry) => entry.shade === changeShade(change))!
  const dark = shade.shade === 'pos-strong' || shade.shade === 'neg-strong'
  return { fill: cssColor(shade.color), text: cssColor(dark ? '--surface' : '--text') }
}

/**
 * Treemap of the companies grouped by sector: the box size is the market cap, the colour the 1-year price change.
 * Every box also shows its ticker and the change with ▲/▼, so the colour is never the only hint.
 */
function MarketMap({ sectors, onSelect }: MarketMapProps) {
  // The boxes by ticker, so the label, tooltip and click can find the company of a box by its name.
  const boxesByTicker = new Map<string, MapCompany>()
  for (const sector of sectors) {
    for (const box of sector.companies) {
      boxesByTicker.set(box.company.ticker, box)
    }
  }

  const chartOption: EChartsOption = {
    tooltip: {
      formatter: (params) => {
        const item = Array.isArray(params) ? params[0] : params
        const box = boxesByTicker.get(item.name)
        // The sector headers have no company: the tooltip shows only the sector name.
        return box ? marketMapTooltipHtml(box.company.name, box.marketCap, box.change) : item.name
      },
    },
    series: [
      {
        type: 'treemap',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        roam: false, // no zooming or dragging
        nodeClick: false, // a click opens the company instead of zooming into the box
        breadcrumb: { show: false },
        // levels[0]: the whole map (gap between the sectors), levels[1]: a sector (grey frame with its name on top),
        // levels[2]: a company box
        levels: [
          { itemStyle: { gapWidth: 6, borderWidth: 0 } },
          {
            itemStyle: { color: cssColor('--border'), borderColor: cssColor('--border'), borderWidth: 3, gapWidth: 3 },
            // The sector name on top; '{b}' is the name of the box (the label formatter below is for the companies)
            upperLabel: { show: true, height: 24, formatter: '{b}', color: cssColor('--muted'), fontSize: 12, fontWeight: 600 },
          },
          { itemStyle: { borderWidth: 0, gapWidth: 0 } },
        ],
        // Ticker and change in the top left corner of each box, compact enough for the smallest box (Costco)
        label: {
          show: true,
          position: 'insideTopLeft',
          padding: [5, 8],
          formatter: (params) => {
            const box = boxesByTicker.get(params.name)
            const change = box && box.change !== null ? formatChange(box.change) : 'N/A'
            return `{ticker|${params.name}}\n{change|${change}}`
          },
          rich: {
            ticker: { fontSize: 15, fontWeight: 700, lineHeight: 19 },
            change: { fontSize: 13, lineHeight: 17 },
          },
        },
        data: sectors.map((sector) => ({
          name: sector.sector,
          children: sector.companies.map((box) => {
            const colors = boxColors(box.change)
            return {
              name: box.company.ticker,
              value: box.marketCap,
              itemStyle: { color: colors.fill },
              label: { color: colors.text },
            }
          }),
        })),
      },
    ],
  }

  return (
    <>
      <ul className="shade-legend" aria-label="Colour: price change 2016">
        {CHANGE_SHADES.map((entry) => (
          <li key={entry.shade}>
            <span className="shade-swatch" style={{ background: `var(${entry.color})` }} />
            {entry.label}
          </li>
        ))}
      </ul>
      <Chart
        option={chartOption}
        height={460}
        onClick={(_dataIndex, _seriesIndex, name) => {
          // Only company boxes open a page; a click on a sector header does nothing.
          if (boxesByTicker.has(name)) onSelect(name)
        }}
      />
    </>
  )
}

export default MarketMap
