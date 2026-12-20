// Light and dark theme. The colours themselves are CSS variables in index.css (:root and :root[data-theme='dark']);
// switching the theme only changes the data-theme attribute on <html>. Plain functions, so they can be tested.

export type Theme = 'light' | 'dark'

/** The key under which the choice is saved in the browser */
export const THEME_KEY = 'ratiolab-theme'

/**
 * The theme to start with: the saved choice, or the system setting if nothing (valid) was saved.
 * index.html runs the same rule in a small script before the page is drawn, so a dark page never flashes white.
 */
export function startTheme(saved: string | null, systemPrefersDark: boolean): Theme {
  if (saved === 'light' || saved === 'dark') return saved
  return systemPrefersDark ? 'dark' : 'light'
}

/** The theme the page shows right now (set by the script in index.html before React starts). */
export function currentTheme(): Theme {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'
}

/**
 * Shows the theme and saves the choice. The attribute changes at once, before React draws again, so the charts read
 * the new colours when they are drawn.
 */
export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute('data-theme', theme)
  try {
    localStorage.setItem(THEME_KEY, theme)
  } catch {
    // storage blocked: the theme still works until the page is reloaded
  }
}
