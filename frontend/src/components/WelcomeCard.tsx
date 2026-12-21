import { useState } from 'react'
import { closeWelcome, welcomeClosed } from '../welcome.ts'

interface WelcomeCardProps {
  companyCount: number
  sectorCount: number
}

/**
 * Shown on the Dashboard until it is closed once: what RatioLab is and three things to try.
 * Meant for someone who sees the app for the first time; "Got it" closes it for good (saved in the browser).
 */
function WelcomeCard({ companyCount, sectorCount }: WelcomeCardProps) {
  // Read once: was the card closed on an earlier visit?
  const [open, setOpen] = useState(() => !welcomeClosed())
  if (!open) return null

  function close() {
    closeWelcome()
    setOpen(false)
  }

  return (
    <section className="welcome-card" aria-labelledby="welcome-title">
      <div>
        <h2 id="welcome-title" className="panel-title">
          Welcome to RatioLab
        </h2>
        <p className="welcome-intro">
          Financial metrics, price charts and comparisons for {companyCount} S&amp;P 500 companies from {sectorCount}{' '}
          sectors, calculated from a public dataset (2010–2016).
        </p>
        <ol className="welcome-steps">
          <li>
            <strong>Click a box</strong> in the market map to open a company.
          </li>
          <li>
            <strong>Click any metric name or value</strong> to see what it means and how it was calculated.
          </li>
          <li>
            <strong>Star companies</strong> (☆) to collect them on your watchlist.
          </li>
        </ol>
      </div>
      <button type="button" className="state-button" onClick={close}>
        Got it
      </button>
    </section>
  )
}

export default WelcomeCard
