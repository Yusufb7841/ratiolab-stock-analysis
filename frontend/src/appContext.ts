// What App passes to every page through React Router's Outlet context.
import { useOutletContext } from 'react-router'
import type { Theme } from './theme.ts'
import type { CompanySummary } from './types.ts'

export interface AppContext {
  /**
   * All companies with their fiscal years, loaded once when the app starts and shared by every page
   * (null while loading). Switching pages then needs no new request.
   */
  companies: CompanySummary[] | null
  /** Why the company list could not be loaded, or null */
  companiesError: string | null
  /** The starred tickers (saved in the browser) and what a click on a star does */
  watchlist: string[]
  toggleWatch: (ticker: string) => void
  /** The current theme: charts read it, so they are drawn again with the new colours when it changes */
  theme: Theme
}

/**
 * The current theme, for the chart components. They read their colours from the CSS variables while they are drawn,
 * so they must be drawn again when the theme changes; reading the theme here makes React do exactly that.
 */
export function useTheme(): Theme {
  return useOutletContext<AppContext>().theme
}
