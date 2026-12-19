interface SectorSelectProps {
  sectors: string[]
  /** The selected sector; an empty string means all sectors. */
  value: string
  onChange: (sector: string) => void
}

function SectorSelect({ sectors, value, onChange }: SectorSelectProps) {
  return (
    <label className="control">
      <span>Sector</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All sectors</option>
        {sectors.map((sector) => (
          <option key={sector} value={sector}>
            {sector}
          </option>
        ))}
      </select>
    </label>
  )
}

export default SectorSelect
