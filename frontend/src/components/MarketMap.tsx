import type { EChartsOption } from 'echarts'
import { cssColor } from '../colors.ts'
import { changeShade, SHADE_COLORS, type MapCompany, type MapSector } from '../dashboard.ts'
import { formatChange, formatMoney } from '../format.ts'
import { marketMapTooltipHtml } from '../tooltip.ts'
import { useTheme } from '../appContext.ts'
import Chart from './Chart.tsx'

interface MarketMapProps {
  sectors: MapSector[]
  /** The fiscal year of the market caps and the calendar year of the price changes */
  year: number
  onSelect: (ticker: string) => void
}

/** The fill and text colour of a company's box: dark shades get white text, light shades dark text. */
function boxColors(change: number | null): { fill: string; text: string } {
  if (change === null) {
    return { fill: cssColor('--border'), text: cssColor('--text') }
  }
  const shade = changeShade(change)
  const dark = shade === 'pos-strong' || shade === 'neg-strong'
  return { fill: cssColor(SHADE_COLORS[shade]), text: cssColor(dark ? '--surface' : '--text') }
}

/**
 * Treemap of the companies grouped by sector: the box size is the market cap, the colour the price change.
 * Every box shows its ticker, the change with ▲/▼ (so the colour is never the only hint) and its market cap, as far as
 * the box has room.
 */
function MarketMap({ sectors, year, onSelect }: MarketMapProps) {
  // The colours are read while drawing, so draw again (as a fresh chart) when the theme changes
  const theme = useTheme()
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
        return box ? marketMapTooltipHtml(box.company.name, year, box.marketCap, box.change) : item.name
      },
    },
    series: [
      {
        type: 'treemap',
        // The treemap animates even when the whole chart has animation: false, so it is switched off here as well
        // (otherwise boxes slide and labels fade in after a year switch, showing in-between states).
        animation: false,
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        roam: false, // no zooming or dragging
        nodeClick: false, // a click opens the company instead of zooming into the box
        breadcrumb: { show: false },
        // levels[0]: the whole map (white gap between the sectors), levels[1]: a sector (its name on top, thin white
        // gaps between its companies), levels[2]: a company box with rounded corners
        levels: [
          // the gaps between the sectors show this level's colour: the card colour, so they match both themes
          { itemStyle: { color: cssColor('--surface'), borderColor: cssColor('--surface'), gapWidth: 10, borderWidth: 0 } },
          {
            itemStyle: { color: cssColor('--surface'), borderColor: cssColor('--surface'), borderWidth: 0, gapWidth: 3 },
            upperLabel: {
              show: true,
              height: 22,
              formatter: '{b}', // the sector name ('{b}' is the name of the box)
              color: cssColor('--muted'),
              fontSize: 12,
              fontWeight: 600,
              padding: [0, 0, 0, 2],
            },
          },
          { itemStyle: { borderWidth: 0, borderRadius: 6 } },
        ],
        // Every box the same three lines, most important first: ticker, price change, market cap. ECharts limits each
        // label to its box and cuts the lines that do not fit (a short box keeps ticker and change); the full name
        // and all values are in the tooltip.
        label: {
          show: true,
          position: 'insideTopLeft',
          // tight lines: 4 + 17 + 16 + 4 = 41 px, so even the shortest box (Costco, 41 px in FY2013) keeps its change
          padding: [4, 8],
          overflow: 'truncate',
          formatter: (params) => {
            const box = boxesByTicker.get(params.name)
            if (!box) return ''
            const change = box.change !== null ? formatChange(box.change) : 'N/A'
            return `{ticker|${params.name}}\n{change|${change}}\n{value|${formatMoney(box.marketCap)}}`
          },
          rich: {
            ticker: { fontSize: 15, fontWeight: 700, lineHeight: 17 },
            change: { fontSize: 13, fontWeight: 600, lineHeight: 16 },
            value: { fontSize: 12, lineHeight: 15 },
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
    <Chart key={theme}
      option={chartOption}
      height={460}
      onClick={(_dataIndex, _seriesIndex, name) => {
        // Only company boxes open a page; a click on a sector header does nothing.
        if (boxesByTicker.has(name)) onSelect(name)
      }}
    />
  )
}

export default MarketMap
