import { FISCAL_YEARS } from '../metrics.ts'
import SegmentThumb from './SegmentThumb.tsx'

interface YearSelectProps {
  value: number
  onChange: (fiscalYear: number) => void
}

/**
 * The fiscal-year buttons 2013 · 2014 · 2015, styled like the time range buttons of the price charts.
 * One click instead of opening a list; the label says "Fiscal year", so the buttons need no "FY".
 * aria-pressed marks the selected year for screen readers.
 */
function YearSelect({ value, onChange }: YearSelectProps) {
  return (
    <div className="control-group">
      <span id="fiscal-year-label">Fiscal year</span>
      <div className="segmented" role="group" aria-labelledby="fiscal-year-label">
        <SegmentThumb index={FISCAL_YEARS.indexOf(value)} count={FISCAL_YEARS.length} />
        {FISCAL_YEARS.map((year) => (
          <button key={year} type="button" aria-pressed={year === value} onClick={() => onChange(year)}>
            {year}
          </button>
        ))}
      </div>
    </div>
  )
}

export default YearSelect
