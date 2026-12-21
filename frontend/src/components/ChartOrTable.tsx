import { useState, type ReactNode } from 'react'

export interface TableColumn {
  label: string
  /** Numbers are right-aligned */
  numeric?: boolean
}

export interface TableRow {
  key: string
  cells: ReactNode[]
}

interface ChartOrTableProps {
  chart: ReactNode
  /** What the table shows, for screen readers, e.g. "Net margin by company, FY2015" */
  caption: string
  columns: TableColumn[]
  rows: TableRow[]
}

/**
 * A chart that can also be shown as a table with the same numbers: for exact values and for screen readers.
 * The button below switches between the two; each chart keeps its own choice.
 */
function ChartOrTable({ chart, caption, columns, rows }: ChartOrTableProps) {
  const [asTable, setAsTable] = useState(false)
  return (
    <>
      {asTable ? (
        <div className="chart-table-wrap">
          <table className="table chart-table">
            <caption className="visually-hidden">{caption}</caption>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.label} className={column.numeric ? 'num' : undefined}>
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  {row.cells.map((cell, index) => (
                    <td key={index} className={columns[index]?.numeric ? 'num' : undefined}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        chart
      )}
      <button type="button" className="view-toggle" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
        {asTable ? 'Show as chart' : 'Show as table'}
      </button>
    </>
  )
}

export default ChartOrTable
