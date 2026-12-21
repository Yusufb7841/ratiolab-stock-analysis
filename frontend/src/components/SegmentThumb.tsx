import type { CSSProperties } from 'react'

interface SegmentThumbProps {
  /** Position of the selected button (0 = first); -1 when none is selected */
  index: number
  /** Number of buttons in the group */
  count: number
}

/**
 * The white highlight behind the selected button of a button group (.segmented). All buttons of a group are equally
 * wide, so the highlight only moves by whole button widths: the CSS uses --index and --count, and a transition on
 * transform lets it slide to a newly selected button instead of jumping.
 */
function SegmentThumb({ index, count }: SegmentThumbProps) {
  if (index < 0) return null
  const style = { '--index': index, '--count': count } as CSSProperties
  return <span className="segment-thumb" style={style} aria-hidden="true" />
}

export default SegmentThumb
