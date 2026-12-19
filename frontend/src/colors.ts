/** Reads a colour from the CSS variables in index.css, so the charts use the same colours as the rest of the page. */
export function cssColor(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}
