import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import './index.css'
import App from './App.tsx'
import CompaniesPage from './pages/CompaniesPage.tsx'
import CompanyPage from './pages/CompanyPage.tsx'
import ComparePage from './pages/ComparePage.tsx'
import ExplorerPage from './pages/ExplorerPage.tsx'
import NotFoundPage from './pages/NotFoundPage.tsx'
import RankingsPage from './pages/RankingsPage.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<App />}>
          {/* The dashboard comes in slice 11. Until then, / opens the company list. */}
          <Route index element={<Navigate to="/companies" replace />} />
          <Route path="companies" element={<CompaniesPage />} />
          <Route path="companies/:ticker" element={<CompanyPage />} />
          <Route path="rankings" element={<RankingsPage />} />
          <Route path="compare" element={<ComparePage />} />
          <Route path="explore" element={<ExplorerPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
