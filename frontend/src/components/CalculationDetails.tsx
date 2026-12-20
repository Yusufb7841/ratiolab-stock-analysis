import { useId } from 'react'
import { createPortal } from 'react-dom'
import { calculation } from '../calculation.ts'
import { formatDate } from '../format.ts'
import { getMetric, type MetricKey } from '../metrics.ts'
import type { Company, FinancialYear } from '../types.ts'

interface CalculationDetailsProps {
  metricKey: MetricKey
  company: Company
  year: FinancialYear
  /** The company's fiscal year before, for revenue growth; null in its first year */
  previous: FinancialYear | null
}

/**
 * A metric value that opens its calculation when clicked: the formula, each input with its CSV column name,
 * the result, and the source row. Works like MetricName: the value is a button that points to a popover card,
 * and the browser opens and closes the card. No React state is needed.
 * The card is placed at the end of the page with createPortal, not inside the table cell: it contains a table itself
 * and would otherwise take over the styles of the surrounding table (lines, no line breaks).
 */
function CalculationDetails({ metricKey, company, year, previous }: CalculationDetailsProps) {
  const metric = getMetric(metricKey)
  const calc = calculation(metricKey, year, previous)
  // A unique id per value, because a table shows many values
  const cardId = useId()

  return (
    <>
      <button type="button" className="metric-name metric-value" popoverTarget={cardId} title="Click to see the calculation">
        {calc.result}
      </button>
      {createPortal(
        <div id={cardId} popover="auto" className="metric-info-card calc-card">
          <button type="button" className="info-close" popoverTarget={cardId} popoverTargetAction="hide" aria-label="Close">
            ×
          </button>
          <h3>{metric.label}</h3>
          <p className="calc-subtitle">
            {company.name} · FY{year.fiscalYear}
          </p>
          <p className="info-formula">{calc.formula}</p>
          <table className="calc-table">
            <tbody>
              {calc.inputs.map((input) => (
                <tr key={input.label}>
                  <td>{input.label}</td>
                  <td className={input.text === 'N/A' ? 'num na' : 'num'}>{input.text}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">{metric.label}</th>
                <td className={calc.reason ? 'num na' : 'num'}>{calc.result}</td>
              </tr>
            </tfoot>
          </table>
          {calc.reason && (
            <p className="calc-reason">
              <strong>N/A:</strong> {calc.reason}
            </p>
          )}
          <p className="calc-source">
            Source: fundamentals.csv · {company.ticker} · period ending {formatDate(year.periodEnd)}
            {calc.valuationDate && (
              <>
                <br />
                Valuation price: unadjusted close on {formatDate(calc.valuationDate)} (prices.csv)
              </>
            )}
          </p>
        </div>,
        document.body,
      )}
    </>
  )
}

export default CalculationDetails
