import { Link } from 'react-router'
import EmptyState from '../components/EmptyState.tsx'

/** Shown for any address that is not a page of the app. */
function NotFoundPage() {
  return (
    <EmptyState
      picture="lost"
      title="Page not found"
      level={1}
      actions={
        <>
          <Link to="/" className="state-button">
            Go to the Dashboard
          </Link>
          <Link to="/companies" className="action-link">
            Company list
          </Link>
        </>
      }
    >
      This address is not a page of RatioLab. Maybe a typo, or an old link.
    </EmptyState>
  )
}

export default NotFoundPage
