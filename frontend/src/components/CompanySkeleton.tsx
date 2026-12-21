/**
 * Shown while a company page loads: grey shapes in the layout of the page (badge and name, four tiles, the price card,
 * the first metric rows), so nothing jumps when the data arrives. Screen readers hear "Loading the company…".
 */
interface CompanySkeletonProps {
  /** false when the page already shows the real header (name and badge are known from the company list) */
  withHead?: boolean
}

function CompanySkeleton({ withHead = true }: CompanySkeletonProps) {
  return (
    <section className="skeleton-page" role="status">
      <span className="visually-hidden">Loading the company…</span>
      {withHead && (
        <div className="skeleton-head" aria-hidden="true">
          <span className="skeleton skeleton-badge" />
          <div>
            <span className="skeleton skeleton-line" style={{ width: 220, height: 24 }} />
            <span className="skeleton skeleton-line" style={{ width: 300 }} />
          </div>
        </div>
      )}
      <div className="stat-tiles" aria-hidden="true">
        {[0, 1, 2, 3].map((tile) => (
          <div key={tile} className="stat-tile">
            <span className="skeleton skeleton-line" style={{ width: '50%' }} />
            <span className="skeleton skeleton-line" style={{ width: '70%', height: 26 }} />
            <span className="skeleton skeleton-line" style={{ width: '40%' }} />
          </div>
        ))}
      </div>
      <div className="panel" aria-hidden="true">
        <span className="skeleton skeleton-line" style={{ width: 120, height: 16 }} />
        <span className="skeleton skeleton-line" style={{ width: 240 }} />
        <span className="skeleton skeleton-block" style={{ height: 260 }} />
      </div>
      <div className="panel skeleton-rows" aria-hidden="true">
        {[0, 1, 2, 3].map((row) => (
          <span key={row} className="skeleton skeleton-line" style={{ height: 18 }} />
        ))}
      </div>
    </section>
  )
}

export default CompanySkeleton
