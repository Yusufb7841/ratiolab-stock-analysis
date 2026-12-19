// One function per backend endpoint.
import type { CompanySummary } from './types.ts'

export async function fetchCompanies(): Promise<CompanySummary[]> {
  const response = await fetch('/api/companies')
  if (!response.ok) {
    throw new Error(`The server answered with HTTP ${response.status}`)
  }
  return response.json()
}
