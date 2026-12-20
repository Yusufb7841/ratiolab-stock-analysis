import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { fetchCompanies } from './api.ts'
import Sidebar from './components/Sidebar.tsx'
import type { AppContext } from './appContext.ts'
import { applyTheme, currentTheme, type Theme } from './theme.ts'
import type { CompanySummary } from './types.ts'
import { loadWatchlist, saveWatchlist, toggleTicker } from './watchlist.ts'

// The layout around every page: the sidebar on the left, the open page on the right.
// The company list, the watchlist and the theme live here, because the sidebar and several pages need the same values.
function App() {
  // The company list: loaded once when the app starts, then shared by every page through the context below
  const [companies, setCompanies] = useState<CompanySummary[] | null>(null)
  const [companiesError, setCompaniesError] = useState<string | null>(null)

  useEffect(() => {
    fetchCompanies()
      .then(setCompanies)
      .catch((err: unknown) => setCompaniesError(err instanceof Error ? err.message : 'Unknown error'))
  }, [])

  // Read the saved list once, when the app starts (a function as initial value runs only on the first render)
  const [watchlist, setWatchlist] = useState<string[]>(loadWatchlist)

  // Save the list whenever it has changed
  useEffect(() => {
    saveWatchlist(watchlist)
  }, [watchlist])

  // "current => …" works on the newest list. With toggleTicker(watchlist, …) two quick clicks would both start from
  // the same old list and the second would undo the first (found in the click check).
  function toggleWatch(ticker: string) {
    setWatchlist((current) => toggleTicker(current, ticker))
  }

  // The theme the script in index.html already set before the page was drawn
  const [theme, setTheme] = useState<Theme>(currentTheme)

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    // First change the page colours, then let React draw again, so the charts read the new colours.
    applyTheme(next)
    setTheme(next)
  }

  // The pages are rendered by <Outlet />; they read these values with useOutletContext().
  const context: AppContext = { companies, companiesError, watchlist, toggleWatch, theme }
  return (
    <div className="app">
      <Sidebar watchCount={watchlist.length} theme={theme} onToggleTheme={toggleTheme} />
      <main className="app-main">
        <Outlet context={context} />
      </main>
    </div>
  )
}

export default App
