// The watchlist: the tickers the user starred, saved in the browser (localStorage), so the list survives a reload.
// Plain functions, so they can be tested without React. The state itself lives in App.

/** The key under which the list is saved in the browser */
export const WATCHLIST_KEY = 'ratiolab-watchlist'

/** What App passes to the pages (React Router's Outlet context) */
export interface WatchlistContext {
  watchlist: string[]
  toggleWatch: (ticker: string) => void
}

/**
 * Reads the saved text, e.g. '["AAPL","MSFT"]'. Anything unexpected (nothing saved, broken text, not a list,
 * entries that are not text, duplicates) is dropped, so a damaged entry can never break the app.
 */
export function parseWatchlist(text: string | null): string[] {
  if (text === null) return []
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return []
  }
  if (!Array.isArray(data)) return []
  const tickers: string[] = []
  for (const entry of data) {
    if (typeof entry === 'string' && !tickers.includes(entry)) {
      tickers.push(entry)
    }
  }
  return tickers
}

/** Adds the ticker at the end, or removes it if it is already on the list. Returns a new list. */
export function toggleTicker(watchlist: string[], ticker: string): string[] {
  return watchlist.includes(ticker) ? watchlist.filter((t) => t !== ticker) : [...watchlist, ticker]
}

/**
 * The saved list. Browsers can block localStorage (e.g. some private windows), then reading throws:
 * the list simply starts empty.
 */
export function loadWatchlist(): string[] {
  try {
    return parseWatchlist(localStorage.getItem(WATCHLIST_KEY))
  } catch {
    return []
  }
}

/** Saves the list; if the browser blocks it, the list still works until the page is reloaded. */
export function saveWatchlist(watchlist: string[]): void {
  try {
    localStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist))
  } catch {
    // storage blocked: nothing to do
  }
}
