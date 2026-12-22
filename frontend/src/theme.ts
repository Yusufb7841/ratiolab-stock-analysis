// Light and dark theme. The colours themselves are CSS variables in index.css (:root and :root[data-theme='dark']);
// switching the theme only changes the data-theme attribute on <html>. Plain functions, so they can be tested.

import { prefersReducedMotion } from './motion.ts'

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

/**
 * Runs `change` (which switches the theme) as a view transition: the browser keeps a picture of the old page, applies
 * the change, and the new theme spreads as a growing circle from `origin` (the theme button) over that picture.
 * Browsers without view transitions, and "reduce motion" in the system settings, switch at once.
 */
export function revealTheme(change: () => void, origin: HTMLElement): void {
  if (typeof document.startViewTransition !== 'function' || prefersReducedMotion()) {
    change()
    return
  }
  const box = origin.getBoundingClientRect()
  const x = box.left + box.width / 2
  const y = box.top + box.height / 2
  // The circle ends at the window corner farthest from the button, so it covers the whole page
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const transition = document.startViewTransition(change)
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 500, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    .catch(() => {
      // the transition was skipped (e.g. a second click right away): the theme has still changed
    })
}

