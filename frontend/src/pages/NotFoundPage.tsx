import { Link } from 'react-router'

/** Shown for any address that is not a page of the app. */
function NotFoundPage() {
  return (
    <section>
      <h1>Page not found</h1>
      <p className="empty">
        This page does not exist. Go to the <Link to="/">Dashboard</Link> or the <Link to="/companies">company list</Link>.
      </p>
    </section>
  )
}

export default NotFoundPage
