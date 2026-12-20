import type { CompanySummary } from '../types.ts'

interface CompanySelectProps {
  label: string
  companies: CompanySummary[]
  /** The picked ticker; an empty string means none */
  value: string
  /** Tickers picked in the other dropdowns; they cannot be picked twice */
  takenTickers: string[]
  /** true: the first option is "None (optional)" */
  optional: boolean
  onChange: (ticker: string) => void
}

function CompanySelect({ label, companies, value, takenTickers, optional, onChange }: CompanySelectProps) {
  return (
    <label className="control">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {optional && <option value="">None (optional)</option>}
        {companies.map((company) => (
          <option key={company.ticker} value={company.ticker} disabled={takenTickers.includes(company.ticker)}>
            {company.name} ({company.ticker})
          </option>
        ))}
      </select>
    </label>
  )
}

export default CompanySelect
