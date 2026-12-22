// @vitest-environment jsdom
// Flow tests: the whole app in a simulated browser (jsdom), used the way a person uses it: click links and buttons,
// type, and read what is on the screen. Testing Library finds elements by their role and visible text, like a user
// (or a screen reader) would. The backend is replaced by fixed test data, and the charts by an empty box: ECharts
// cannot draw meaningfully without a real browser, and the chart options are built by functions tested elsewhere.
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BrowserRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AppRoutes from './AppRoutes.tsx'
import { INTRO_KEY } from './intro.ts'
import { company, year } from './testData.ts'
import type { PricePoint } from './types.ts'
import { WATCHLIST_KEY } from './watchlist.ts'

vi.mock('./components/Chart.tsx', () => ({ default: () => null }))

// Three companies with real values (rounded): two in one sector, one in another
const apple = company(
  'AAPL',
  'Apple Inc.',
  'Information Technology',
  [
    year(2013, { estimatedMarketCap: 446.7e9, revenue: 170.9e9, netIncome: 37.0e9, netMargin: 0.217 }),
    year(2014, { estimatedMarketCap: 613.3e9, revenue: 182.8e9, netIncome: 39.5e9, netMargin: 0.216 }),
    year(2015, { estimatedMarketCap: 660.0e9, revenue: 233.7e9, netIncome: 53.4e9, netMargin: 0.228 }),
  ],
  { 2013: 0.054, 2014: 0.377, 2015: -0.046 },
)
const microsoft = company(
  'MSFT',
  'Microsoft Corp.',
  'Information Technology',
  [
    year(2013, { estimatedMarketCap: 289.3e9, netMargin: 0.28 }),
    year(2014, { estimatedMarketCap: 340.0e9, netMargin: 0.25 }),
    year(2015, { estimatedMarketCap: 361.3e9, netMargin: 0.13 }),
  ],
  { 2013: 0.401, 2014: 0.243, 2015: 0.194 },
)
const walmart = company(
  'WMT',
  'Wal-Mart Stores',
  'Consumer Staples',
  [
    year(2013, { estimatedMarketCap: 235.9e9, netMargin: 0.036 }),
    year(2014, { estimatedMarketCap: 250.0e9, netMargin: 0.035 }),
    year(2015, { estimatedMarketCap: 274.3e9, netMargin: 0.034 }),
  ],
  { 2013: 0.153, 2014: 0.091, 2015: -0.286 },
)
const companies = [apple, microsoft, walmart]
const prices: PricePoint[] = [
  { date: '2016-12-29', close: 116.73 },
  { date: '2016-12-30', close: 115.82 },
]

/** The backend's answer to one request, from the test data (unknown addresses get a 404 like the real API) */
function answer(url: string): Response {
  const json = (data: unknown) => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } })
  const path = new URL(url, 'http://localhost').pathname
  if (path === '/api/companies') return json(companies)
  const match = path.match(/^\/api\/companies\/([A-Z]+)(\/financials|\/prices)?$/)
  const found = match ? companies.find((entry) => entry.ticker === match[1]) : undefined
  if (!match || !found) return new Response('Not found', { status: 404 })
  if (match[2] === '/financials') return json(found.financialYears)
  if (match[2] === '/prices') return json(prices)
  return json({ ticker: found.ticker, name: found.name, sector: found.sector, subIndustry: found.subIndustry })
}

// While set, the details of a company (not the list) wait for it, to see the page before they arrive
let detailsHeld: Promise<void> | null = null

beforeEach(() => {
  localStorage.clear()
  // Most flows start after the intro was seen once
  localStorage.setItem(INTRO_KEY, 'yes')
  detailsHeld = null
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) => {
      if (detailsHeld && /\/api\/companies\/[A-Z]/.test(url)) await detailsHeld
      return answer(url)
    }),
  )
  // jsdom has no modal dialogs: open and close the intro like a browser does (close fires the "close" event)
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute('open', '')
  }
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute('open')
    this.dispatchEvent(new Event('close'))
  }
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

/** Starts the real app at an address, like typing it into the browser */
function openApp(address: string) {
  window.history.replaceState(null, '', address)
  render(
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>,
  )
  return userEvent.setup()
}

describe('RatioLab in a simulated browser', () => {
  it('starts on the Dashboard and follows the sidebar', async () => {
    const user = openApp('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeDefined()

    await user.click(screen.getByRole('link', { name: 'Rankings' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Rankings' })).toBeDefined()
    // the open page is marked in the sidebar
    expect(screen.getByRole('link', { name: 'Rankings' }).getAttribute('aria-current')).toBe('page')
  })

  it('stars a company, finds it on the watchlist and removes it again', async () => {
    const user = openApp('/companies')
    await user.click(await screen.findByRole('button', { name: 'Add MSFT to the watchlist' }))
    // the number next to "Watchlist" in the sidebar
    expect(screen.getByLabelText('1 companies').textContent).toBe('1')

    await user.click(screen.getByRole('link', { name: /^Watchlist/ }))
    expect(await screen.findByRole('link', { name: 'Microsoft Corp.' })).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Apple Inc.' })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Remove MSFT from the watchlist' }))
    expect(await screen.findByRole('heading', { name: 'Your watchlist is empty' })).toBeDefined()
    expect(localStorage.getItem(WATCHLIST_KEY)).toBe('[]')
  })

  it('opens a page in the view its address describes, and writes changes back into the address', async () => {
    const user = openApp('/companies?year=2013&q=wal')
    expect(await screen.findByRole('link', { name: 'Wal-Mart Stores' })).toBeDefined()
    expect(screen.queryByRole('link', { name: 'Apple Inc.' })).toBeNull()
    expect((screen.getByLabelText('Search') as HTMLInputElement).value).toBe('wal')
    expect(screen.getByRole('button', { name: '2013' }).getAttribute('aria-pressed')).toBe('true')

    await user.click(screen.getByRole('button', { name: '2014' }))
    expect(await screen.findByRole('button', { name: '2014', pressed: true })).toBeDefined()
    expect(window.location.search).toContain('year=2014')
    expect(window.location.search).toContain('q=wal')
  })

  it('shows a friendly empty state when the search finds nothing, and resets the search', async () => {
    const user = openApp('/companies')
    await user.type(await screen.findByLabelText('Search'), 'zzz')
    expect(await screen.findByRole('heading', { name: 'No company matches' })).toBeDefined()

    await user.click(screen.getByRole('button', { name: 'Show all companies' }))
    expect(await screen.findByRole('link', { name: 'Apple Inc.' })).toBeDefined()
    // the header row and one row per company
    expect(screen.getAllByRole('row')).toHaveLength(4)
  })

  it('opens a company: the header at once, then the details with their calculations', async () => {
    let releaseDetails = () => {}
    detailsHeld = new Promise((resolve) => {
      releaseDetails = resolve
    })
    const user = openApp('/companies')
    await user.click(await screen.findByRole('link', { name: 'Apple Inc.' }))

    // name, sector and badge come from the company list, so the header is there while the details still load
    expect(await screen.findByRole('heading', { level: 1, name: /^Apple Inc\./ })).toBeDefined()
    expect(screen.getByRole('status').textContent).toContain('Loading the company')

    releaseDetails()
    expect(await screen.findByRole('heading', { name: /^Metrics by fiscal year/ })).toBeDefined()
    // the net margin of FY2015 opens its calculation with the real inputs
    const value = screen
      .getAllByTitle('Click to see the calculation')
      .find((button) => button.textContent?.includes('22.8%'))
    const card = document.getElementById(value?.getAttribute('popovertarget') ?? '')
    expect(card?.textContent).toContain('$53.4B')
    expect(card?.textContent).toContain('$233.7B')
  })

  it('welcomes a first visit with the intro, which then stays closed until asked for', async () => {
    localStorage.removeItem(INTRO_KEY)
    const user = openApp('/')
    const intro = await screen.findByRole('dialog')
    expect(within(intro).getByRole('heading', { name: 'Welcome to RatioLab' })).toBeDefined()

    await user.click(within(intro).getByRole('button', { name: 'Next' }))
    expect(within(intro).getByRole('heading', { name: 'Everything at a glance' })).toBeDefined()

    await user.click(within(intro).getByRole('button', { name: 'Skip' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(localStorage.getItem(INTRO_KEY)).toBe('yes')

    await user.click(screen.getByRole('button', { name: 'Show the intro' }))
    expect(await screen.findByRole('heading', { name: 'Welcome to RatioLab' })).toBeDefined()
  })

  it('explains what to do when the backend is not running', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw new TypeError('Failed to fetch')
      }),
    )
    openApp('/')
    expect(await screen.findByText('The companies could not be loaded.')).toBeDefined()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeDefined()
  })
})
