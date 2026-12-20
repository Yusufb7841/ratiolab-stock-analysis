// The states a page shows before its content: loading, and an error. Every page uses these two, so they look the same
// everywhere instead of a plain "Loading…" line or a bare error code.

/** Shown while the data is on its way (usually only for a moment, because everything runs locally). */
export function LoadingState({ text = 'Loading…' }: { text?: string }) {
  return (
    <div className="state-card" role="status">
      <span className="spinner" aria-hidden="true" />
      {text}
    </div>
  )
}

interface ErrorStateProps {
  /** What could not be loaded, e.g. "The companies" */
  what: string
  /** The technical message, e.g. "The server answered with HTTP 500" */
  detail: string
}

/**
 * Shown when the backend does not answer or answers with an error. The most likely cause on a local setup is a backend
 * that is not running, so the card says how to start it. "Try again" simply loads the page again.
 */
export function ErrorState({ what, detail }: ErrorStateProps) {
  return (
    <div className="state-card error-state" role="alert">
      <div>
        <p className="state-title">{what} could not be loaded.</p>
        <p>
          Is the backend running? Start it with <code>./gradlew bootRun</code> in the <code>backend</code> folder, then try
          again.
        </p>
        <p className="state-detail">Details: {detail}</p>
      </div>
      <button type="button" className="state-button" onClick={() => window.location.reload()}>
        Try again
      </button>
    </div>
  )
}
