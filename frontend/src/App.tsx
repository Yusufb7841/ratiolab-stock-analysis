import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { Outlet, useLocation } from 'react-router'
import { fetchCompanies } from './api.ts'
import IntroSlides from './components/IntroSlides.tsx'
import Sidebar from './components/Sidebar.tsx'
import type { AppContext } from './appContext.ts'
import { introSeen, markIntroSeen } from './intro.ts'
import { applyTheme, currentTheme, revealTheme, type Theme } from './theme.ts'
import type { CompanySummary } from './types.ts'
import { loadWatchlist, saveWatchlist, toggleTicker } from './watchlist.ts'

// The layout around every page: the sidebar on the left, the open page on the right.
// The company list, the watchlist and the theme live here, because the sidebar and several pages need the same values.
function App() {
  const location = useLocation()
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

  // How often the list was changed during this visit: the sidebar number bumps on every change, but not at the start (0)
  const [watchChanges, setWatchChanges] = useState(0)

  // Save the list whenever it has changed
  useEffect(() => {
    saveWatchlist(watchlist)
  }, [watchlist])

  // "current => …" works on the newest list. With toggleTicker(watchlist, …) two quick clicks would both start from
  // the same old list and the second would undo the first (found in the click check).
  function toggleWatch(ticker: string) {
    setWatchlist((current) => toggleTicker(current, ticker))
    setWatchChanges((count) => count + 1)
  }

  // The theme the script in index.html already set before the page was drawn
  const [theme, setTheme] = useState<Theme>(currentTheme)

  function toggleTheme(button: HTMLElement) {
    const next = theme === 'dark' ? 'light' : 'dark'
    revealTheme(() => {
      // First change the page colours, then let React draw again, so the charts read the new colours.
      // flushSync: React draws at once (charts included), inside the transition, instead of a moment later.
      flushSync(() => {
        applyTheme(next)
        setTheme(next)
      })
    }, button)
  }

  // The intro slides: open by themselves on the first visit, later from the "?" in the sidebar
  const [introOpen, setIntroOpen] = useState(() => !introSeen())

  function closeIntro() {
    markIntroSeen()
    setIntroOpen(false)
  }

  // The pages are rendered by <Outlet />; they read these values with useOutletContext().
  const context: AppContext = { companies, companiesError, watchlist, toggleWatch, theme }
  return (
    <div className="app">
      <Sidebar
        watchCount={watchlist.length}
        watchChanges={watchChanges}
        theme={theme}
        onToggleTheme={toggleTheme}
        onShowIntro={() => setIntroOpen(true)}
      />
      <main className="app-main">
        {/* key: a new wrapper for every page (path), so its short fade-in starts again; choices in the address
            (?year=…) keep the same key, so changing a year does not fade the page */}
        <div key={location.pathname} className="page-enter">
          <Outlet context={context} />
        </div>
      </main>
      {/* The intro shows real numbers, so it waits for the company list */}
      {introOpen && companies && <IntroSlides companies={companies} onClose={closeIntro} />}
    </div>
  )
}

export default App
