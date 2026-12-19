import { Outlet } from 'react-router'
import Sidebar from './components/Sidebar.tsx'

// The layout around every page: the sidebar on the left, the open page on the right.
function App() {
  return (
    <div className="app">
      <Sidebar />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  )
}

export default App
