import type { ReactNode } from 'react'

/** Small drawings in the style of the intro: a soft circle with a simple picture, coloured by the theme (CSS classes) */
const PICTURES = {
  // a card with an empty star and two sparkles: nothing collected yet
  watchlist: (
    <>
      <circle className="empty-bg" cx="60" cy="48" r="44" />
      <rect className="empty-card" x="34" y="20" width="52" height="56" rx="10" />
      <path
        className="empty-line"
        transform="translate(38 26) scale(2.2)"
        vectorEffect="non-scaling-stroke"
        d="M10 3l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.3l5-.7z"
      />
      <path className="empty-spark" d="M22 26v8M18 30h8M96 64v6M93 67h6" />
      <circle className="empty-dot" cx="94" cy="26" r="3" />
    </>
  ),
  // a list with a magnifying glass that finds nothing
  search: (
    <>
      <circle className="empty-bg" cx="60" cy="48" r="44" />
      <rect className="empty-card" x="26" y="20" width="54" height="56" rx="10" />
      <path className="empty-text-line" d="M36 34h34M36 46h26M36 58h30" />
      <circle className="empty-lens" cx="78" cy="58" r="14" />
      <path className="empty-line" d="M74 58h8M88 68l9 9" />
    </>
  ),
  // a chart whose line breaks off into a question mark: this address leads nowhere
  lost: (
    <>
      <circle className="empty-bg" cx="60" cy="48" r="44" />
      <rect className="empty-card" x="24" y="20" width="72" height="56" rx="10" />
      <path className="empty-line" d="M34 64l12-12 10 6 12-16" />
      <path className="empty-line empty-dashed" d="M68 42l12-8" />
      <text className="empty-mark" x="80" y="36">
        ?
      </text>
    </>
  ),
}

interface EmptyStateProps {
  picture: keyof typeof PICTURES
  title: string
  children: ReactNode
  /** Links or buttons for the next step */
  actions?: ReactNode
  /** 1 when the state is the whole page (not found), so its title is the page heading */
  level?: 1 | 2
}

/**
 * What a page shows when there is nothing to show (empty watchlist, no search result, unknown address):
 * a small drawing, a title, one or two sentences and the next step, instead of a grey line of text.
 */
function EmptyState({ picture, title, children, actions, level = 2 }: EmptyStateProps) {
  const Heading = level === 1 ? 'h1' : 'h2'
  return (
    <section className={`empty-state${level === 1 ? ' page' : ''}`}>
      <svg className="empty-picture" viewBox="0 0 120 96" aria-hidden="true">
        {PICTURES[picture]}
      </svg>
      <Heading>{title}</Heading>
      <p>{children}</p>
      {actions && <div className="empty-actions">{actions}</div>}
    </section>
  )
}

export default EmptyState
