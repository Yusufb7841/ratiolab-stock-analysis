interface SearchBoxProps {
  value: string
  onChange: (search: string) => void
}

function SearchBox({ value, onChange }: SearchBoxProps) {
  return (
    <label className="control grow">
      <span>Search</span>
      <input
        type="search"
        placeholder="Name or ticker"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  )
}

export default SearchBox
