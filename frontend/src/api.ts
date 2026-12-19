// One function per backend endpoint.
import type { Company, CompanySummary, FinancialYear, PricePoint } from './types.ts'

/** Thrown when the backend answers 404, for example for an unknown ticker. */
export class NotFoundError extends Error {}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (response.status === 404) {
    throw new NotFoundError(`Not found: ${url}`)
  }
  if (!response.ok) {
    throw new Error(`The server answered with HTTP ${response.status}`)
  }
  return response.json()
}

export function fetchCompanies(): Promise<CompanySummary[]> {
  return getJson('/api/companies')
}

export function fetchCompany(ticker: string): Promise<Company> {
  return getJson(`/api/companies/${encodeURIComponent(ticker)}`)
}

export function fetchFinancials(ticker: string): Promise<FinancialYear[]> {
  return getJson(`/api/companies/${encodeURIComponent(ticker)}/financials`)
}

export function fetchPrices(ticker: string): Promise<PricePoint[]> {
  return getJson(`/api/companies/${encodeURIComponent(ticker)}/prices`)
}
