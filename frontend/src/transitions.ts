// Types of change for React's view transitions (<ViewTransition>). A change can carry a type, and a component
// animates only for the types it names: a company badge glides only when a company is opened, a watchlist row fades
// out only when its star is removed. Every other change shows the new state at once.
// A type sticks only to updates made inside the same startTransition, so the type and the change go in together.

/** Opening a company from a list, or going back to the list: badge and name glide between the two places */
export const COMPANY_GLIDE = 'company-glide'

/** Removing a star on the Watchlist: the row fades out, the rows below move up */
export const REMOVE_ROW = 'remove-row'
