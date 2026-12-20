// One colour per sector, used everywhere a sector is shown in colour (Chart Explorer dots, company badges),
// so a sector always looks the same. The four colours were checked against each other with a palette validator.

const SECTOR_COLORS: Record<string, string> = {
  'Consumer Discretionary': '--c1', // blue
  'Consumer Staples': '--c2', // orange
  'Health Care': '--c3', // teal
  'Information Technology': '--c4', // violet
  Industrials: '--c5', // raspberry
}

/** The CSS variable of a sector's colour; a sector not in the list gets the neutral grey. */
export function sectorColor(sector: string): string {
  return SECTOR_COLORS[sector] ?? '--muted'
}

/** The letters on a company's badge: the first two letters of its ticker, e.g. "AA" for AAPL. */
export function badgeLetters(ticker: string): string {
  return ticker.slice(0, 2)
}
