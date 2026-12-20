import { sparklinePoints } from '../sparkline.ts'
import ChangeLabel from './ChangeLabel.tsx'

const WIDTH = 64
const HEIGHT = 24

interface SparklineProps {
  /** The weekly closes of the year, starting with the last close of the year before; null if there are none */
  values: number[] | null
  /** The price change of the year, from the same closes */
  change: number | null
}

/**
 * A tiny price line for one year with its change next to it: green if the price rose, red if it fell.
 * Drawn as a small SVG by hand, not with ECharts: ten full charts in a table would be heavy, and a line needs no axes.
 * The line is only decoration for the number next to it, so screen readers skip it.
 */
function Sparkline({ values, change }: SparklineProps) {
  if (values === null || change === null) {
    return <span className="na">N/A</span>
  }
  return (
    <span className="sparkline">
      <svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
        <polyline className={change >= 0 ? 'pos' : 'neg'} points={sparklinePoints(values, WIDTH, HEIGHT)} />
      </svg>
      <ChangeLabel change={change} />
    </span>
  )
}

export default Sparkline
