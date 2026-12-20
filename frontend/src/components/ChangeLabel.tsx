import { formatChange } from '../format.ts'

/** A price change in green with ▲ or in red with ▼, e.g. "▲ +7.9%". Exactly 0 stays neutral. */
function ChangeLabel({ change }: { change: number }) {
  const colour = change > 0 ? 'pos' : change < 0 ? 'neg' : undefined
  return <span className={colour}>{formatChange(change)}</span>
}

export default ChangeLabel
