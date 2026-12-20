import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import Sidebar from './components/Sidebar.tsx'
import { loadWatchlist, saveWatchlist, toggleTicker, type WatchlistContext } from './watchlist.ts'

// The layout around every page: the sidebar on the left, the open page on the right.
// The watchlist lives here, because the sidebar (count) and several pages (stars) need the same list.
function App() {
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

  // The pages are rendered by <Outlet />; they read the list with useOutletContext().
  const context: WatchlistContext = { watchlist, toggleWatch }
  return (
    <div className="app">
      <Sidebar watchCount={watchlist.length} />
      <main className="app-main">
        <Outlet context={context} />
      </main>
    </div>
  )
}

export default App
