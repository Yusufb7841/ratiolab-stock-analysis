import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchCompany, NotFoundError } from './api.ts'

// Replaces the browser's fetch with a fake that always gives the same answer.
function answerWith(status: number, body: unknown) {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status })))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('api', () => {
  it('returns the JSON body of a successful answer', async () => {
    answerWith(200, { ticker: 'AAPL', name: 'Apple Inc.', sector: 'Information Technology', subIndustry: null })
    await expect(fetchCompany('AAPL')).resolves.toMatchObject({ ticker: 'AAPL', name: 'Apple Inc.' })
    expect(fetch).toHaveBeenCalledWith('/api/companies/AAPL')
  })

  it('throws a NotFoundError for 404, so the page can show "Company not found"', async () => {
    answerWith(404, { status: 404, title: 'Not Found', detail: 'No company with ticker XYZ' })
    await expect(fetchCompany('XYZ')).rejects.toBeInstanceOf(NotFoundError)
  })

  it('throws a normal error for other failures', async () => {
    answerWith(500, {})
    const result = fetchCompany('AAPL')
    await expect(result).rejects.toThrow('HTTP 500')
    await expect(result).rejects.not.toBeInstanceOf(NotFoundError)
  })
})
