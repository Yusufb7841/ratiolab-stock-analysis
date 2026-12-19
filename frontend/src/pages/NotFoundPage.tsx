import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <section>
      <h1>Page not found</h1>
      <p>
        This page does not exist. <Link to="/companies">Go to the company list</Link>.
      </p>
    </section>
  )
}

export default NotFoundPage
