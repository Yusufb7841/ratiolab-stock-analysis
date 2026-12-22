import { useId } from 'react'

interface InfoTipProps {
  /** What the note is about: the name of the button for screen readers, and the heading of the card */
  title: string
  /** The sentences of the note, one line each */
  notes: string[]
}

/**
 * A small ⓘ next to a title that opens a short note, with the same browser popover as the metric names (closes on a
 * click outside or Esc, no React state). Explanations that used to stand as grey footnotes under charts and tables
 * live here, so the pages stay calm. Only <span> elements, because the ⓘ sits inside a heading.
 */
function InfoTip({ title, notes }: InfoTipProps) {
  const cardId = useId()
  return (
    <>
      <button type="button" className="info-tip" popoverTarget={cardId} aria-label={title} title={title}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="7.25" />
          <path d="M10 9v4.5M10 6.5v.01" />
        </svg>
      </button>
      <span id={cardId} popover="auto" className="metric-info-card info-tip-card">
        <button type="button" className="info-close" popoverTarget={cardId} popoverTargetAction="hide" aria-label="Close">
          ×
        </button>
        <span className="info-label">{title}</span>
        {notes.map((note) => (
          <span key={note} className="info-tip-note">
            {note}
          </span>
        ))}
      </span>
    </>
  )
}

export default InfoTip
