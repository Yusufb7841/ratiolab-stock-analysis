interface WatchButtonProps {
  ticker: string
  watched: boolean
  onToggle: (ticker: string) => void
  /** large: the button with text on the company page; otherwise only the star (table rows) */
  large?: boolean
}

/** A star that adds the company to the watchlist or removes it: ☆ not on the list, ★ on the list. */
function WatchButton({ ticker, watched, onToggle, large = false }: WatchButtonProps) {
  const action = watched ? `Remove ${ticker} from the watchlist` : `Add ${ticker} to the watchlist`
  return (
    <button
      type="button"
      className={`watch-button${large ? ' large' : ''}${watched ? ' watched' : ''}`}
      onClick={() => onToggle(ticker)}
      title={action}
      // The small star has no text, so screen readers get the action as its name
      aria-label={large ? undefined : action}
    >
      <span aria-hidden="true">{watched ? '★' : '☆'}</span>
      {large && (watched ? ' On watchlist' : ' Add to watchlist')}
    </button>
  )
}

export default WatchButton
