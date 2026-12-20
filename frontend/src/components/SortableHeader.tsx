import type { Sort, SortKey } from '../companyList.ts'

interface SortableHeaderProps {
  label: string
  sortKey: SortKey
  sort: Sort
  onSort: (key: SortKey) => void
  numeric?: boolean
}

/** A table header cell that sorts the table when clicked. The sorted column shows ▲ (ascending) or ▼ (descending). */
function SortableHeader({ label, sortKey, sort, onSort, numeric = false }: SortableHeaderProps) {
  const active = sort.key === sortKey
  // aria-sort tells screen readers which column is sorted and in which direction.
  const ariaSort = active ? (sort.ascending ? 'ascending' : 'descending') : 'none'
  return (
    <th className={numeric ? 'num' : undefined} aria-sort={ariaSort}>
      <button type="button" className="sort-button" onClick={() => onSort(sortKey)}>
        {label}
        {active && <span aria-hidden="true">{sort.ascending ? ' ▲' : ' ▼'}</span>}
      </button>
    </th>
  )
}

export default SortableHeader
