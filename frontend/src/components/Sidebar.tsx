import { Link, NavLink } from 'react-router'

// The pages in the sidebar, in groups. Each later slice adds its page here.
const NAV_GROUPS = [
  {
    title: 'Overview',
    links: [
      { to: '/', label: 'Dashboard' },
      { to: '/companies', label: 'Companies' },
      { to: '/rankings', label: 'Rankings' },
    ],
  },
  {
    title: 'Analysis',
    links: [
      { to: '/compare', label: 'Compare' },
      { to: '/explore', label: 'Chart Explorer' },
    ],
  },
]

function Sidebar() {
  return (
    <aside className="sidebar">
      <Link to="/" className="brand">
        <img src="/favicon.svg" alt="" width="28" height="28" />
        RatioLab
      </Link>
      <nav aria-label="Main navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="nav-section">
            <p className="nav-group">{group.title}</p>
            {/* NavLink adds the class "active" when its page (or a page below it) is open.
                "end" for the dashboard: every page is below "/", but only "/" itself should highlight it. */}
            {group.links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className="nav-link">
                {link.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  )
}

export default Sidebar
