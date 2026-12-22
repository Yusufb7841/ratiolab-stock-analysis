import { PRICE_RANGES, type PriceRange } from '../prices.ts'
import SegmentThumb from './SegmentThumb.tsx'

interface RangeButtonsProps {
  value: PriceRange
  onChange: (range: PriceRange) => void
}

/** The time range buttons 1M, 6M, 1Y, 5Y, Max. aria-pressed marks the selected one. */
function RangeButtons({ value, onChange }: RangeButtonsProps) {
  return (
    <div className="segmented" role="group" aria-label="Time range">
      <SegmentThumb index={PRICE_RANGES.indexOf(value)} count={PRICE_RANGES.length} />
      {PRICE_RANGES.map((range) => (
        <button key={range} type="button" aria-pressed={range === value} onClick={() => onChange(range)}>
          {range}
        </button>
      ))}
    </div>
  )
}

export default RangeButtons
