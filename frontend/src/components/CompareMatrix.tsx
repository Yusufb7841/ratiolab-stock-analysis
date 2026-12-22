import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import { previousYear } from '../calculation.ts'
import { bestPositions } from '../compare.ts'
import { formatMetric, METRIC_GROUPS, metricsInGroup, metricValue } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'
import CalculationDetails from './CalculationDetails.tsx'
import MetricName from './MetricName.tsx'

interface CompareMatrixProps {
  /** All companies, for the pickers */
  companies: CompanySummary[]
  /** One ticker per column (always three); the third may be '' (no company) */
  picks: string[]
  onPick: (slot: number, ticker: string) => void
  fiscalYear: number
}

/** Each column is a lane in its colour (blue, orange, teal); the price and history charts use the same colours. */
function laneStyle(slot: number): CSSProperties {
  return { '--company-color': `var(--c${slot + 1})` } as CSSProperties
}

interface LanePickerProps {
  slot: number
  company: CompanySummary | null
  companies: CompanySummary[]
  /** Tickers picked in the other columns: they cannot be picked twice */
  taken: string[]
  onPick: (slot: number, ticker: string) => void
}

/**
 * The header of a column: the company name (right-aligned like the numbers below) with ▾, and the ticker as a link to
 * the company page. A real <select> lies invisibly over the name, so a click opens the browser's normal list and the
 * keyboard works as usual; only its look is replaced. The third column is optional.
 */
function LanePicker({ slot, company, companies, taken, onPick }: LanePickerProps) {
  const optional = slot === 2
  return (
    <>
      <span className="lane-picker">
        <span className="lane-name" aria-hidden="true">
          {company ? company.name : '+ Add a company'} <span className="lane-caret">▾</span>
        </span>
        <select
          aria-label={`Company ${slot + 1}${optional ? ' (optional)' : ''}`}
          value={company ? company.ticker : ''}
          onChange={(event) => onPick(slot, event.target.value)}
        >
          {optional && <option value="">{company ? 'No third company' : 'Add a company'}</option>}
          {companies.map((c) => (
            <option key={c.ticker} value={c.ticker} disabled={taken.includes(c.ticker)}>
              {c.name} ({c.ticker})
            </option>
          ))}
        </select>
      </span>
      {company ? (
        <Link to={`/companies/${company.ticker}`} className="ticker lane-link" title={`Open ${company.name}`}>
          {company.ticker}
        </Link>
      ) : (
        <span className="ticker">optional</span>
      )}
    </>
  )
}

/**
 * One card with the column headers (the company pickers), then one card per metric group (Size, Performance,
 * Valuation). There are always three columns, so the pickers line up with the values below; an empty third column
 * stays blank. Only the performance group highlights the better value.
 */
function CompareMatrix({ companies, picks, onPick, fiscalYear }: CompareMatrixProps) {
  const slots = picks.map((ticker) => companies.find((company) => company.ticker === ticker) ?? null)

  // The same column widths in every card, so the columns line up from card to card.
  const columns = (
    <colgroup>
      <col className="label-col" />
      {slots.map((_, slot) => (
        <col key={slot} />
      ))}
    </colgroup>
  )
  const laneClass = (slot: number, extra = '') =>
    `num lane${slots[slot] ? '' : ' lane-empty'}${extra ? ' ' + extra : ''}`

  return (
    <div className="metric-cards lanes">
      <div className="table-wrap">
        <table className="table">
          {columns}
          <thead>
            <tr>
              <th>
                Metric
                <span className="column-hint">click a name or value for details</span>
              </th>
              {slots.map((company, slot) => (
                <th key={slot} className={laneClass(slot)} style={laneStyle(slot)}>
                  <LanePicker
                    slot={slot}
                    company={company}
                    companies={companies}
                    taken={picks.filter((ticker, index) => index !== slot && ticker !== '')}
                    onPick={onPick}
                  />
                </th>
              ))}
            </tr>
          </thead>
        </table>
      </div>

      {METRIC_GROUPS.map((group) => {
        const metrics = metricsInGroup(group.key)
        const highlighted = metrics.some((metric) => metric.direction !== 0)
        return (
          <section key={group.key}>
            <h3 className="group-title">
              {group.label}
              {highlighted && <span className="group-badge">better value highlighted</span>}
            </h3>
            <div className="table-wrap">
              <table className="table">
                {columns}
                <tbody>
                  {metrics.map((metric) => {
                    const values = slots.map((company) => (company ? metricValue(company, fiscalYear, metric.key) : null))
                    const best = bestPositions(values, metric.direction)
                    return (
                      <tr key={metric.key}>
                        <td>
                          <MetricName metricKey={metric.key} />
                          {metric.direction === -1 && <span className="metric-hint">lower is better</span>}
                        </td>
                        {slots.map((company, slot) => {
                          if (!company) {
                            return <td key={slot} className={laneClass(slot)} style={laneStyle(slot)} />
                          }
                          const value = values[slot]
                          const isBest = best.includes(slot)
                          // The company's data for the chosen year; a company without that year shows a plain N/A
                          const year = company.financialYears.find((entry) => entry.fiscalYear === fiscalYear)
                          return (
                            <td key={slot} className={laneClass(slot, value === null ? 'na' : '')} style={laneStyle(slot)}>
                              {/* The better value gets a pill in the lane's colour with bold text, not colour alone. */}
                              <span className={isBest ? 'best' : undefined}>
                                {year ? (
                                  <CalculationDetails
                                    metricKey={metric.key}
                                    company={company}
                                    year={year}
                                    previous={previousYear(company.financialYears, year)}
                                  />
                                ) : (
                                  formatMetric(metric.kind, value)
                                )}
                              </span>
                              {isBest && <span className="visually-hidden"> (better)</span>}
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default CompareMatrix
