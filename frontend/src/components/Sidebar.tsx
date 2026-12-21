import { ViewTransition, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import { formatDate } from '../format.ts'
import { LAST_TRADING_DAY } from '../prices.ts'
import type { Theme } from '../theme.ts'

/**
 * Small line icons for the pages, drawn as inline SVG (no icon library). They use "currentColor",
 * so they take the colour of the link: grey, darker on hover, blue for the open page.
 */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      className="nav-icon"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

const ICONS = {
  // four tiles
  dashboard: (
    <Icon>
      <rect x="3" y="3" width="6" height="8" rx="1.5" />
      <rect x="11" y="3" width="6" height="5" rx="1.5" />
      <rect x="11" y="10" width="6" height="7" rx="1.5" />
      <rect x="3" y="13" width="6" height="4" rx="1.5" />
    </Icon>
  ),
  // a list
  companies: (
    <Icon>
      <path d="M7 5h10M7 10h10M7 15h10" />
      <circle cx="3.5" cy="5" r="0.8" />
      <circle cx="3.5" cy="10" r="0.8" />
      <circle cx="3.5" cy="15" r="0.8" />
    </Icon>
  ),
  // horizontal bars, longest first
  rankings: (
    <Icon>
      <path d="M3 4.5h14M3 10h10M3 15.5h6" />
    </Icon>
  ),
  // two columns side by side
  compare: (
    <Icon>
      <rect x="3" y="3" width="5.5" height="14" rx="1.5" />
      <rect x="11.5" y="3" width="5.5" height="14" rx="1.5" />
    </Icon>
  ),
  // a star
  watchlist: (
    <Icon>
      <path d="M10 3l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.3l5-.7z" />
    </Icon>
  ),
  // an "i" in a circle
  about: (
    <Icon>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 9v4.5M10 6.5v.01" />
    </Icon>
  ),
  // a half-filled circle: light and dark
  theme: (
    <Icon>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 3a7 7 0 0 0 0 14z" fill="currentColor" />
    </Icon>
  ),
  // axes with dots
  explore: (
    <Icon>
      <path d="M3 3v14h14" />
      <circle cx="8" cy="11" r="1.2" />
      <circle cx="12" cy="7" r="1.2" />
      <circle cx="15" cy="12" r="1.2" />
    </Icon>
  ),
}

/**
 * The blue background of the open page's link. Only the open link has one, always with the view-transition name
 * "nav-pill": on a page change React finds that name on the old and on the new link, and the browser glides the
 * background from one to the other ("share"). Nothing else animates with it ("none").
 */
function NavPill() {
  return (
    <ViewTransition name="nav-pill" default="none" share="nav-slide">
      <span className="nav-pill" aria-hidden="true" />
    </ViewTransition>
  )
}

// The pages in the sidebar, in groups. Each later slice adds its page here.
const NAV_GROUPS = [
  {
    title: 'Overview',
    links: [
      { to: '/', label: 'Dashboard', icon: ICONS.dashboard },
      { to: '/companies', label: 'Companies', icon: ICONS.companies },
      { to: '/rankings', label: 'Rankings', icon: ICONS.rankings },
    ],
  },
  {
    title: 'Analysis',
    links: [
      { to: '/compare', label: 'Compare', icon: ICONS.compare },
      { to: '/explore', label: 'Chart Explorer', icon: ICONS.explore },
    ],
  },
  {
    title: 'Personal',
    links: [{ to: '/watchlist', label: 'Watchlist', icon: ICONS.watchlist }],
  },
]

interface SidebarProps {
  /** How many companies are on the watchlist; shown next to "Watchlist" when it is not 0 */
  watchCount: number
  /** How often the watchlist changed during this visit; each change makes the number bump once */
  watchChanges: number
  theme: Theme
  /** Switches the theme; gets the button, because the new theme spreads from there */
  onToggleTheme: (button: HTMLElement) => void
  /** Opens the intro slides again */
  onShowIntro: () => void
}

function Sidebar({ watchCount, watchChanges, theme, onToggleTheme, onShowIntro }: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="brand-row">
        <Link to="/" className="brand">
          <img src="/favicon.svg" alt="" width="28" height="28" />
          RatioLab
        </Link>
        {/* Small on purpose: the intro is help, not a page */}
        <button type="button" className="intro-button" onClick={onShowIntro} aria-label="Show the intro" title="Show the intro">
          ?
        </button>
      </div>
      <nav aria-label="Main navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="nav-section">
            <p className="nav-group">{group.title}</p>
            {/* NavLink adds the class "active" when its page (or a page below it) is open.
                "end" for the dashboard: every page is below "/", but only "/" itself should highlight it. */}
            {group.links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'} className="nav-link">
                {/* NavLink tells its content whether its page is open */}
                {({ isActive }) => (
                  <>
                    {isActive && <NavPill />}
                    {link.icon}
                    {link.label}
                    {link.to === '/watchlist' && watchCount > 0 && (
                      <span
                        key={watchChanges}
                        className={watchChanges > 0 ? 'nav-count bump' : 'nav-count'}
                        aria-label={`${watchCount} companies`}
                      >
                        {watchCount}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      {/* At the bottom, apart from the pages: information about the data, and the theme */}
      <div className="sidebar-foot">
        {/* So nobody takes the 2016 prices for today's prices */}
        <p className="data-note">Data as of {formatDate(LAST_TRADING_DAY)}</p>
        <NavLink to="/about" className="nav-link">
          {({ isActive }) => (
            <>
              {isActive && <NavPill />}
              {ICONS.about}
              About Data
            </>
          )}
        </NavLink>
        <button
          type="button"
          className="nav-link theme-toggle"
          onClick={(event) => onToggleTheme(event.currentTarget)}
        >
          {ICONS.theme}
          {theme === 'dark' ? 'Light mode' : 'Dark mode'}
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
