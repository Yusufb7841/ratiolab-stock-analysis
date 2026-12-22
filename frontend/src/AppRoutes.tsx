import { Route, Routes } from 'react-router'
import App from './App.tsx'
import AboutPage from './pages/AboutPage.tsx'
import CompaniesPage from './pages/CompaniesPage.tsx'
import CompanyPage from './pages/CompanyPage.tsx'
import ComparePage from './pages/ComparePage.tsx'
import DashboardPage from './pages/DashboardPage.tsx'
import ExplorerPage from './pages/ExplorerPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import RankingsPage from './pages/RankingsPage.tsx'

/**
 * Every page of the app and its address. main.tsx puts them into the browser's router; the flow tests
 * (appFlows.test.tsx) start the same pages, so they test the real app.
 */
function AppRoutes() {
  return (
    <Routes>
      <Route element={<App />}>
        <Route index element={<DashboardPage />} />
        {/* The same page component twice: the key makes React start each page fresh (search, sorting),
            instead of keeping the state of one page when switching to the other */}
        <Route path="companies" element={<CompaniesPage key="companies" />} />
        <Route path="companies/:ticker" element={<CompanyPage />} />
        <Route path="rankings" element={<RankingsPage />} />
        <Route path="compare" element={<ComparePage />} />
        <Route path="explore" element={<ExplorerPage />} />
        <Route path="watchlist" element={<CompaniesPage key="watchlist" onlyWatched />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
