// Whether the welcome card on the Dashboard was closed. Saved in the browser like the watchlist and the theme.

/** The key under which the choice is saved in the browser */
export const WELCOME_KEY = 'ratiolab-welcome-closed'

/** True if the card was closed before. If the browser blocks the storage, the card is simply shown. */
export function welcomeClosed(): boolean {
  try {
    return localStorage.getItem(WELCOME_KEY) === 'yes'
  } catch {
    return false
  }
}

/** Remembers that the card was closed; if the browser blocks it, the card returns after a reload. */
export function closeWelcome(): void {
  try {
    localStorage.setItem(WELCOME_KEY, 'yes')
  } catch {
    // storage blocked: nothing to do
  }
}
