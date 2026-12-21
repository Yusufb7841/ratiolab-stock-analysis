import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { sectorsOf } from '../companyList.ts'
import { changeShade, largestCompanies, marketMap, SHADE_COLORS } from '../dashboard.ts'
import { formatMoney, formatPercent } from '../format.ts'
import { introExample } from '../intro.ts'
import { DEFAULT_FISCAL_YEAR, FISCAL_YEARS, METRICS, metricValue } from '../metrics.ts'
import type { CompanySummary } from '../types.ts'
import CompanyBadge from './CompanyBadge.tsx'

interface IntroSlidesProps {
  companies: CompanySummary[]
  /** Called when the intro closes (Skip, Start exploring or Esc) */
  onClose: () => void
}

interface Slide {
  title: string
  text: string
  picture: ReactNode
}

/** A delay for the small entrance animations, so the parts of a picture appear one after another */
function delay(ms: number): CSSProperties {
  return { animationDelay: `${ms}ms` }
}

/** A mouse pointer with a pulsing ring: "click here" */
function ClickHint() {
  return (
    <span className="intro-click">
      <span className="intro-ring" />
      <svg className="intro-cursor" viewBox="0 0 16 20" width="16" height="20">
        <path d="M1 1v15l4-4 3 7 3-1.3-3-6.7h6z" fill="#fff" stroke="#101828" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </span>
  )
}

/** Slide 1: the RatioLab mark with growing bars and the key facts, all counted from the data */
function WelcomePicture({ companies }: { companies: CompanySummary[] }) {
  const facts = [
    [companies.length, 'companies'],
    [sectorsOf(companies).length, 'sectors'],
    [METRICS.length, 'metrics'],
    [`${FISCAL_YEARS[0]}–${FISCAL_YEARS[FISCAL_YEARS.length - 1]}`, 'fiscal years'],
  ]
  return (
    <div className="intro-hero">
      <span className="intro-logo">
        <span style={delay(120)} />
        <span style={delay(200)} />
        <span style={delay(280)} />
      </span>
      <ul className="intro-facts">
        {facts.map(([value, label], index) => (
          <li key={label} style={delay(380 + index * 70)}>
            <strong>{value}</strong> {label}
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Slide 2: a small market map from the real data. One column per sector, as wide as the sector's share; in it one box
 * per company, as tall as the company's share (flex-grow does the sizing). Colours as on the Dashboard.
 */
function MapPicture({ companies }: { companies: CompanySummary[] }) {
  const columns = marketMap(companies, DEFAULT_FISCAL_YEAR)
    .sectors.map((sector) => ({
      sector: sector.sector,
      total: sector.companies.reduce((sum, box) => sum + box.marketCap, 0),
      boxes: [...sector.companies].sort((a, b) => b.marketCap - a.marketCap),
    }))
    .sort((a, b) => b.total - a.total)
  const total = columns.reduce((sum, column) => sum + column.total, 0)
  // The position of each box from the top left, so the boxes appear one after another
  const order = new Map(columns.flatMap((column) => column.boxes).map((box, position) => [box.company.ticker, position]))
  return (
    <div className="intro-map">
      {columns.map((column) => (
        <div key={column.sector} className="intro-map-column" style={{ flexGrow: column.total / total }}>
          {column.boxes.map((box) => {
            const shade = box.change === null ? null : changeShade(box.change)
            const dark = shade === 'pos-strong' || shade === 'neg-strong'
            const position = order.get(box.company.ticker) ?? 0
            const style: CSSProperties = {
              flexGrow: box.marketCap / column.total,
              background: shade ? `var(${SHADE_COLORS[shade]})` : 'var(--border)',
              color: dark ? 'var(--surface)' : 'var(--text)',
              ...delay(150 + position * 45),
            }
            return (
              <span key={box.company.ticker} className="intro-map-box" style={style}>
                {box.company.ticker}
                {position === 0 && <ClickHint />}
              </span>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/** Slide 3: a metric value that is clicked, and the card with its calculation (real numbers of the largest company) */
function CalculationPicture({ companies }: { companies: CompanySummary[] }) {
  const example = introExample(companies, DEFAULT_FISCAL_YEAR)
  if (!example) return null
  const { company, year } = example
  return (
    <div className="intro-calc">
      <p className="intro-calc-row">
        <span className="intro-calc-link">Net margin</span>
        <span className="intro-calc-link intro-calc-value">
          {formatPercent(year.netMargin)}
          <ClickHint />
        </span>
      </p>
      <div className="intro-calc-card" style={delay(500)}>
        <p>Net income ÷ Revenue</p>
        <p className="intro-calc-numbers">
          {formatMoney(year.netIncome)} ÷ {formatMoney(year.revenue)} = <strong>{formatPercent(year.netMargin)}</strong>
        </p>
        <p>
          {company.name} · FY{year.fiscalYear}
        </p>
      </div>
    </div>
  )
}

/** Slide 4: the three largest companies side by side in their Compare colours, the first one starred */
function ComparePicture({ companies }: { companies: CompanySummary[] }) {
  const lanes = largestCompanies(companies, DEFAULT_FISCAL_YEAR, 3).map(({ company }) => ({
    company,
    margin: metricValue(company, DEFAULT_FISCAL_YEAR, 'netMargin'),
  }))
  const highest = Math.max(...lanes.map((lane) => lane.margin ?? 0), 0.01)
  return (
    <div className="intro-compare">
      <div className="intro-lanes">
        {lanes.map(({ company, margin }, slot) => (
          <div key={company.ticker} className="intro-lane" style={{ '--company-color': `var(--c${slot + 1})` } as CSSProperties}>
            <span className="intro-lane-head">
              <CompanyBadge ticker={company.ticker} sector={company.sector} />
              {slot === 0 && (
                <span className="intro-star" style={delay(800)}>
                  ★
                </span>
              )}
            </span>
            <span className="intro-bar-track">
              <span
                className="intro-bar"
                style={{ height: `${(Math.max(margin ?? 0, 0) / highest) * 100}%`, ...delay(250 + slot * 90) }}
              />
            </span>
            <span className="intro-lane-value">{formatPercent(margin)}</span>
          </div>
        ))}
      </div>
      <p className="intro-caption">Net margin, FY{DEFAULT_FISCAL_YEAR}</p>
    </div>
  )
}

/**
 * The intro: four short slides in a native <dialog>. showModal() makes the browser dim the page behind it (::backdrop),
 * keep the keyboard focus inside, close it with Esc and give the focus back afterwards, so none of that is written here.
 * It opens by itself on the first visit and from the "?" next to the name in the sidebar.
 */
function IntroSlides({ companies, onClose }: IntroSlidesProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const [index, setIndex] = useState(0)
  // Which way the slide moves in: from the right for "Next", from the left for "Back"
  const [direction, setDirection] = useState<'forward' | 'back'>('forward')

  // Open as a modal dialog once it is on the page (the check: React may run this twice while developing)
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    nextRef.current?.focus()
  }, [])

  const slides: Slide[] = [
    {
      title: 'Welcome to RatioLab',
      text: `RatioLab turns the annual reports and share prices of ${companies.length} S&P 500 companies into clear metrics and charts. Here is what you can do in under a minute.`,
      picture: <WelcomePicture companies={companies} />,
    },
    {
      title: 'Everything at a glance',
      text: 'On the Dashboard every company is a box: the bigger the box, the more the company is worth; green and red show how its share price changed. Click a box to open the company.',
      picture: <MapPicture companies={companies} />,
    },
    {
      title: 'Every number explained',
      text: 'Click any metric name or value to see what it means, its formula and the numbers from the annual report it was calculated from.',
      picture: <CalculationPicture companies={companies} />,
    },
    {
      title: 'Compare and keep track',
      text: 'Put up to three companies side by side in Compare, and star (☆) the ones you want to follow: they are collected on your watchlist.',
      picture: <ComparePicture companies={companies} />,
    },
  ]
  const slide = slides[index]
  const last = index === slides.length - 1

  function go(target: number) {
    if (target < 0 || target >= slides.length) return
    setDirection(target > index ? 'forward' : 'back')
    setIndex(target)
  }

  // close() fires the dialog's "close" event, like Esc does, so both end in onClose
  function close() {
    dialogRef.current?.close()
  }

  return (
    <dialog
      ref={dialogRef}
      className="intro"
      aria-labelledby={titleId}
      onClose={onClose}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(index + 1)
        if (event.key === 'ArrowLeft') go(index - 1)
      }}
    >
      {/* key={index}: a new element for every slide, so its entrance animation starts again */}
      <div className="intro-picture" aria-hidden="true">
        <div key={index} className={`intro-anim ${direction}`}>
          {slide.picture}
        </div>
      </div>
      <div className="intro-body">
        <div key={index} className={`intro-anim ${direction}`}>
          <h2 id={titleId}>{slide.title}</h2>
          <p>{slide.text}</p>
        </div>
      </div>
      <div className="intro-foot">
        <div className="intro-dots">
          {slides.map((entry, dot) => (
            <button
              key={entry.title}
              type="button"
              className="intro-dot"
              aria-label={`Slide ${dot + 1} of ${slides.length}: ${entry.title}`}
              aria-current={dot === index ? 'step' : undefined}
              onClick={() => go(dot)}
            />
          ))}
        </div>
        <div className="intro-actions">
          {index > 0 && (
            <button type="button" className="intro-back" onClick={() => go(index - 1)}>
              Back
            </button>
          )}
          <button ref={nextRef} type="button" className="state-button" onClick={() => (last ? close() : go(index + 1))}>
            {last ? 'Start exploring' : 'Next'}
          </button>
        </div>
      </div>
      {!last && (
        <button type="button" className="intro-skip" onClick={close}>
          Skip
        </button>
      )}
    </dialog>
  )
}

export default IntroSlides
