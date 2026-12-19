import { Outlet } from 'react-router'

// The layout around every page. The sidebar comes in slice 3.
function App() {
  return (
    <div className="app">
      <header className="app-header">
        <span className="brand">RatioLab</span>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}

export default App
