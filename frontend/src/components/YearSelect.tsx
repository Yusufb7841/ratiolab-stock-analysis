import { FISCAL_YEARS } from '../metrics.ts'

interface YearSelectProps {
  value: number
  onChange: (fiscalYear: number) => void
}

function YearSelect({ value, onChange }: YearSelectProps) {
  return (
    <label className="control">
      <span>Fiscal year</span>
      <select value={value} onChange={(event) => onChange(Number(event.target.value))}>
        {FISCAL_YEARS.map((year) => (
          <option key={year} value={year}>
            FY{year}
          </option>
        ))}
      </select>
    </label>
  )
}

export default YearSelect
